// backend/server.js
const express = require("express");
const crypto = require("crypto");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ====== TEST CREDENTIALS ======
const ACCESS_KEY = "6dcb1c42b11e3d8e85c81b46d2ca74e3";
const PROFILE_ID = "1D983DA6-305A-445F-90C8-74C94E671447";
const SECRET_KEY =
  "4487386f71a44d4fac0a285ef7bb113010d740c5225743be91504a9498ccfa275bc133e15832457d84bb7c33f31c62a5e5f0f1f07f5c4c929b4fa900c18df7cd0033bb54c3b64b81b198e95cbd8d6baee47f33b3d1ff42289397f857d72335ab2496ce2188a048f0af150468787cf19d7100f2d0825c4ba588ad5fef42ae49d9";
// ===============================

// HMAC SHA256 signature
function sign(data, secretKey) {
  return crypto.createHmac("sha256", secretKey).update(data).digest("base64");
}

// Build string to sign
function buildDataToSign(params) {
  return params.signed_field_names
    .split(",")
    .map((field) => `${field}=${params[field]}`)
    .join(",");
}

// API endpoint to generate signature
app.post("/api/sign-request", (req, res) => {
  try {
    const { amount, currency, transaction_uuid, reference_number } = req.body;

    const signed_date_time = new Date().toISOString().replace(/\.\d+Z$/, "Z");

    const params = {
      access_key: ACCESS_KEY,
      profile_id: PROFILE_ID,
      transaction_uuid,
      signed_field_names:
        "access_key,profile_id,transaction_uuid,signed_field_names,unsigned_field_names,signed_date_time,locale,transaction_type,reference_number,amount,currency",
      unsigned_field_names: "",
      signed_date_time,
      locale: "en",
      transaction_type: "sale",
      reference_number,
      amount,
      currency,
    };

    const dataToSign = buildDataToSign(params);
    const signature = sign(dataToSign, SECRET_KEY);

    console.log("\n===== Signing Request =====");
    console.log("Params:", params);
    console.log("Data to Sign:", dataToSign);
    console.log("Signature:", signature);
    console.log("==========================\n");

    res.json({
      ...params,
      signature,
    });
  } catch (error) {
    console.error("Signature Error:", error);
    res.status(500).json({ error: "Signature generation failed" });
  }
});

app.listen(3000, () => {
  console.log("✅ Signature Server running on http://localhost:3000");
});