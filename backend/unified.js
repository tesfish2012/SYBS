require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cybersourceRestApi = require('cybersource-rest-client');

const app = express();
app.use(cors());
app.use(express.json());

const configObj = {
    authenticationType: 'HTTP_SIGNATURE',
    merchantID: process.env.MERCHANT_ID,
    merchantKeyId: process.env.REST_KEY_ID,
    merchantsecretKey: process.env.REST_SHARED_SECRET,
    runEnvironment: 'apitest.cybersource.com',
    logConfiguration: {
        enableLog: false,
        logFilename: 'cybs',
        logDirectory: 'log',
        loggingLevel: 'debug',
        enableMasking: true
    }
};

// --- ROUTE 1: GENERATE CAPTURE CONTEXT (Already working) ---
app.post('/generate-capture-context', (req, res) => {
    try {
        const apiClient = new cybersourceRestApi.ApiClient();
        const instance = new cybersourceRestApi.MicroformIntegrationApi(configObj, apiClient);
        const request = new cybersourceRestApi.GenerateCaptureContextRequest();
        
        request.clientVersion = "v2"; 
        request.allowedPaymentTypes = ["CARD"]; 
        request.allowedCardNetworks = ["VISA", "MASTERCARD", "AMEX"];
        request.targetOrigins = ["http://localhost:3000"];
        
        instance.generateCaptureContext(request, (error, data, response) => {
            if (error) {
                res.status(400).send(error.response ? error.response.text : error.message);
            } else {
                res.send(data); 
            }
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// --- ROUTE 2: PROCESS PAYMENT (NEW) ---
app.post('/process-payment', (req, res) => {
    try {
        const { transientToken, amount, currency } = req.body;

        const apiClient = new cybersourceRestApi.ApiClient();
        const paymentsInstance = new cybersourceRestApi.PaymentsApi(configObj, apiClient);

        const request = new cybersourceRestApi.CreatePaymentRequest();

        // 1. Client Reference Info (Unique Order ID)
        request.clientReferenceInformation = {
            code: "ORDER_" + Date.now()
        };

        // 2. Processing Information (The Token!)
        // This replaces the raw card number
        request.tokenInformation = {
            transientTokenJwt: transientToken
        };

        // 3. Order Amount Details
        request.orderInformation = {
            amountDetails: {
                totalAmount: amount || "100.00",
                currency: currency || "USD"
            },
            billTo: {
                firstName: "John",
                lastName: "Doe",
                address1: "1 Market St",
                locality: "San Francisco",
                administrativeArea: "CA",
                postalCode: "94105",
                country: "US",
                email: "test@cybs.com"
            }
        };

        console.log("Processing payment for token:", transientToken.substring(0, 20) + "...");

        paymentsInstance.createPayment(request, (error, data, response) => {
            if (error) {
                const errorBody = error.response ? JSON.parse(error.response.text) : error;
                console.error("Payment Error:", errorBody);
                res.status(400).json(errorBody);
            } else {
                console.log("Payment Success! Status:", data.status);
                res.status(200).json(data);
            }
        });
    } catch (err) {
        console.error("Internal Server Error:", err);
        res.status(500).send(err.message);
    }
});

app.listen(3000, () => console.log('Backend running on http://localhost:3000'));