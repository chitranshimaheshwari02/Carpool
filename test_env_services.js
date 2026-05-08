require("dotenv").config();
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const { Resend } = require("resend");

async function testServices() {
  console.log("🔍 Starting Environment Service Verification...\n");

  // 1. Check MongoDB
  console.log("--- 1. MongoDB Connection ---");
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("❌ MONGO_URI is missing from .env");
  } else {
    try {
      console.log("Connecting to MongoDB...");
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log("✅ MongoDB connected successfully!");
      await mongoose.disconnect();
    } catch (err) {
      console.error("❌ MongoDB connection failed:", err.message);
    }
  }

  // 2. Check Nodemailer (SMTP)
  console.log("\n--- 2. Email Service (Nodemailer) ---");
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  if (!emailUser || !emailPass) {
    console.error("❌ EMAIL_USER or EMAIL_PASS is missing");
  } else {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: emailUser, pass: emailPass }
      });
      await transporter.verify();
      console.log("✅ Nodemailer/SMTP verified successfully!");
    } catch (err) {
      console.error("❌ Nodemailer verification failed:", err.message);
      console.log("💡 Tip: Make sure you use an 'App Password' if using Gmail with 2FA.");
    }
  }

  // 3. Check Resend
  console.log("\n--- 3. Resend API ---");
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey || resendKey.startsWith("re_...")) {
    console.error("❌ RESEND_API_KEY is missing or invalid");
  } else {
    try {
      const resend = new Resend(resendKey);
      // We don't send an email, just check if the key format is likely okay
      console.log("✅ Resend API key found.");
    } catch (err) {
      console.error("❌ Resend check failed:", err.message);
    }
  }

  // 4. Check Brevo
  console.log("\n--- 4. Brevo API ---");
  const brevoKey = process.env.BREVO_API_KEY;
  if (!brevoKey || brevoKey.startsWith("xkeysib-...")) {
    console.error("❌ BREVO_API_KEY is missing or invalid");
  } else {
    console.log("✅ Brevo API key found.");
  }

  console.log("\n--- Verification Complete ---");
  process.exit(0);
}

testServices().catch(err => {
  console.error("Test script crashed:", err);
  process.exit(1);
});
