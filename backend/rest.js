const axios = require('axios');
const crypto = require('crypto');

// --- CONFIGURATION ---
const config = {
    merchantId: 'wgsm0002001',
    keyId: '1f594aff-7a07-4f2c-b313-303b7b44fb9d',
    sharedSecret: 'yQiS24+3EI2j7uSFp10W4m607AoXL2iiq10I4U1Ri5Q=', 
    host: 'apitest.cybersource.com',
    resource: '/pts/v2/payments'
};

const payload = {
    "clientReferenceInformation": { "code": "TC50171_6" },
    "paymentInformation": {
        "card": {
            "number": "4111111111111111",
            "expirationMonth": "12",
            "expirationYear": "2031"
        }
    },
    "orderInformation": {
        "amountDetails": {
             "totalAmount": "4000", "currency": "ETB"
             },
        "billTo": {
            "firstName": "Kidit",
            "lastName": "Fish",
            "address1": "1 Market St",
            "locality": "San Francisco",
            "administrativeArea": "CA",
            "postalCode": "94105",
            "country": "US",
            "email": "test@cybs.com",
            "phoneNumber": "4158880000"
        }
    }
};

async function sendPayment() {
    const body = JSON.stringify(payload);
    const date = new Date().toUTCString();

    // 1. Generate Digest
    const digest = "SHA-256=" + crypto.createHash('sha256').update(body, 'utf8').digest('base64');

    // 2. Build Signature String (Strict order)
    const signatureString = 
        `host: ${config.host}\n` +
        `v-c-date: ${date}\n` +
        `request-target: post ${config.resource}\n` +
        `digest: ${digest}\n` +
        `v-c-merchant-id: ${config.merchantId}`;

    // 3. Generate HMAC-SHA256 Signature
    const sharedSecretBytes = Buffer.from(config.sharedSecret, 'base64');
    const signatureBase64 = crypto.createHmac('sha256', sharedSecretBytes)
                                  .update(signatureString)
                                  .digest('base64');

    // 4. Build Header
    const signatureHeader = `keyid="${config.keyId}", algorithm="HmacSHA256", headers="host v-c-date request-target digest v-c-merchant-id", signature="${signatureBase64}"`;

    try {
        const response = await axios({
            method: 'post',
            url: `https://${config.host}${config.resource}`,
            data: body,
            headers: {
                'Content-Type': 'application/json',
                'v-c-merchant-id': config.merchantId,
                'v-c-date': date,
                'Host': config.host,
                'Digest': digest,
                'Signature': signatureHeader
            }
        });

        console.log('SUCCESS:', response.data);
    } catch (error) {
        if (error.response) {
            console.error('DECLINED:', error.response.status);
            console.error(JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('ERROR:', error.message);
        }
    }
}

sendPayment();