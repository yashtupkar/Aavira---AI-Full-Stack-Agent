const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const  transporter  = require("../config/nodemailer");
const { createLog } = require("../utils/activityLogger");



// Contact form submission route
router.post("/contact", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: "Name, email, and message are required fields",
      });
    }

    // Email template for the contact form submission
    const contactEmailTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4f46e5; color: white; padding: 10px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 20px; }
          .field { margin-bottom: 15px; }
          .field-label { font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>New Contact Form Submission</h2>
          </div>
          <div class="content">
            <div class="field">
              <span class="field-label">Name:</span> ${name}
            </div>
            <div class="field">
              <span class="field-label">Email:</span> ${email}
            </div>
            <div class="field">
              <span class="field-label">Phone:</span> ${phone || "Not provided"}
            </div>
            <div class="field">
              <span class="field-label">Subject:</span> ${
                subject || "No subject"
              }
            </div>
            <div class="field">
              <span class="field-label">Message:</span><br>
              ${message}
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Email options
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: process.env.SENDER_EMAIL, // Your company email
      subject: `New Contact Form: ${subject || "No Subject"}`,
      html: contactEmailTemplate,
      replyTo: email, // So you can reply directly to the sender
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Optional: Send a confirmation email to the user
    const userConfirmationTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4f46e5; color: white; padding: 10px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Thank You for Contacting Us</h2>
          </div>
          <div class="content">
            <p>Hello ${name},</p>
            <p>Thank you for reaching out to us. We have received your message and will get back to you shortly.</p>
            <p><strong>Your message:</strong><br>${message}</p>
            <p>Best regards,<br>The Devplex Team</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const userMailOptions = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: "Thank you for contacting Devplex",
      html: userConfirmationTemplate,
    };

      await transporter.sendMail(userMailOptions);
      
          await createLog({
            userId: null, // or skip this field
            username: name,
            activity: "CONTACT FORM",
            description: `Contact form submitted by ${email} with message: ${message}`,
            status: "info",
          });


    res.json({
      success: true,
      message: "Message sent successfully! We'll get back to you soon.",
    });
  } catch (error) {
      console.error("Contact form error:", error);

    res.status(500).json({
      success: false,
      error:
        "An error occurred while sending your message. Please try again later.",
    });
  }
});

module.exports = router;
