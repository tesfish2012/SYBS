<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
    <h1 class="text-3xl font-bold text-gray-800 mb-8">
      Wegagen Secure Payment Portal
    </h1>

    <div class="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
      <h3 class="text-xl font-semibold text-gray-700 mb-4">
        Order Summary
      </h3>

      <p class="text-gray-600 mb-1">Invoice: {{ order.reference_number }}</p>
      <p class="text-gray-800 font-bold mb-6">Amount: {{ order.amount }} {{ order.currency }}</p>

      <!-- Hosted Checkout Form -->
      <form
        v-if="signatureData"
        :action="cyberSourceUrl"
        method="post"
        class="space-y-3"
        target="_blank"
      >
        <input type="hidden" name="access_key" :value="signatureData.access_key" />
        <input type="hidden" name="profile_id" :value="signatureData.profile_id" />
        <input type="hidden" name="transaction_uuid" :value="signatureData.transaction_uuid" />
        <input type="hidden" name="signed_field_names" :value="signatureData.signed_field_names" />
        <input type="hidden" name="unsigned_field_names" :value="signatureData.unsigned_field_names" />
        <input type="hidden" name="signed_date_time" :value="signatureData.signed_date_time" />
        <input type="hidden" name="locale" value="en" />
        <input type="hidden" name="transaction_type" value="sale" />
        <input type="hidden" name="reference_number" :value="signatureData.reference_number" />
        <input type="hidden" name="amount" :value="signatureData.amount" />
        <input type="hidden" name="currency" :value="signatureData.currency" />
        <input type="hidden" name="signature" :value="signatureData.signature" />

        <button
          type="submit"
          class="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold shadow"
        >
          Proceed to Secure Payment
        </button>
      </form>

      <button
        v-else
        @click="getSignature"
        :disabled="loading"
        class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold shadow mt-4"
      >
        {{ loading ? "Preparing Secure Session..." : "Checkout Now" }}
      </button>
    </div>

    <div v-if="signatureData" class="mt-6 p-4 bg-gray-100 rounded shadow text-sm text-gray-700 w-full max-w-md">
      <!-- <h4 class="font-semibold mb-2">Debug Info:</h4>
      <pre>{{ signatureData }}</pre> -->
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      loading: false,
      cyberSourceUrl: "https://testsecureacceptance.cybersource.com/pay",
      signatureData: null,
      order: {
        amount: "102.21",
        currency: "USD",
        reference_number: "INV-" + Date.now(),
        transaction_uuid: crypto.randomUUID(),
      },
    };
  },
  methods: {
    async getSignature() {
      this.loading = true;
      try {
        const response = await axios.post("http://localhost:3000/api/sign-request", {
          amount: this.order.amount,
          currency: this.order.currency,
          transaction_uuid: this.order.transaction_uuid,
          reference_number: this.order.reference_number,
        });
        console.log("Signature Data Received:", response.data);
        this.signatureData = response.data;
      } catch (err) {
        console.error("Signature Error:", err);
        alert("Could not generate secure signature.");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>