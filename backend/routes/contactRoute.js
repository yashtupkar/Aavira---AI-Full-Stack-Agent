// const express = require("express");
// const router = express.Router();
// const nodemailer = require("nodemailer");
// const  transporter  = require("../config/nodemailer");
// const { createLog } = require("../utils/activityLogger");
// const EnterpriseSchema = require("../models/EnterpriseSchema");



// // Contact form submission route
// router.post("/contact", async (req, res) => {
//   try {
//     const { name, email, phone, subject, message } = req.body;

//     // Validate required fields
//     if (!name || !email || !message) {
//       return res.status(400).json({
//         success: false,
//         error: "Name, email, and message are required fields",
//       });
//     }

//     // Email template for the contact form submission
//     const contactEmailTemplate = `
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <style>
//           body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
//           .container { max-width: 600px; margin: 0 auto; padding: 20px; }
//           .header { background-color: #4f46e5; color: white; padding: 10px; text-align: center; }
//           .content { background-color: #f9f9f9; padding: 20px; }
//           .field { margin-bottom: 15px; }
//           .field-label { font-weight: bold; }
//         </style>
//       </head>
//       <body>
//         <div class="container">
//           <div class="header">
//             <h2>New Contact Form Submission</h2>
//           </div>
//           <div class="content">
//             <div class="field">
//               <span class="field-label">Name:</span> ${name}
//             </div>
//             <div class="field">
//               <span class="field-label">Email:</span> ${email}
//             </div>
//             <div class="field">
//               <span class="field-label">Phone:</span> ${phone || "Not provided"}
//             </div>
//             <div class="field">
//               <span class="field-label">Subject:</span> ${
//                 subject || "No subject"
//               }
//             </div>
//             <div class="field">
//               <span class="field-label">Message:</span><br>
//               ${message}
//             </div>
//           </div>
//         </div>
//       </body>
//       </html>
//     `;

//     // Email options
//     const mailOptions = {
//       from: process.env.SENDER_EMAIL,
//       to: process.env.SENDER_EMAIL, // Your company email
//       subject: `New Contact Form: ${subject || "No Subject"}`,
//       html: contactEmailTemplate,
//       replyTo: email, // So you can reply directly to the sender
//     };

//     // Send email
//     await transporter.sendMail(mailOptions);

//     // Optional: Send a confirmation email to the user
//     const userConfirmationTemplate = `
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <style>
//           body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
//           .container { max-width: 600px; margin: 0 auto; padding: 20px; }
//           .header { background-color: #4f46e5; color: white; padding: 10px; text-align: center; }
//           .content { background-color: #f9f9f9; padding: 20px; }
//         </style>
//       </head>
//       <body>
//         <div class="container">
//           <div class="header">
//             <h2>Thank You for Contacting Us</h2>
//           </div>
//           <div class="content">
//             <p>Hello ${name},</p>
//             <p>Thank you for reaching out to us. We have received your message and will get back to you shortly.</p>
//             <p><strong>Your message:</strong><br>${message}</p>
//             <p>Best regards,<br>The Devplex Team</p>
//           </div>
//         </div>
//       </body>
//       </html>
//     `;

//     const userMailOptions = {
//       from: process.env.SENDER_EMAIL,
//       to: email,
//       subject: "Thank you for contacting Devplex",
//       html: userConfirmationTemplate,
//     };

//       await transporter.sendMail(userMailOptions);
      
//           await createLog({
//             userId: null, // or skip this field
//             username: name,
//             activity: "CONTACT FORM",
//             description: `Contact form submitted by ${email} with message: ${message}`,
//             status: "contact",
//           });


//     res.json({
//       success: true,
//       message: "Message sent successfully! We'll get back to you soon.",
//     });
//   } catch (error) {
//       console.error("Contact form error:", error);

//     res.status(500).json({
//       success: false,
//       error:
//         "An error occurred while sending your message. Please try again later.",
//     });
//   }
// });

// //entreprise contact
// router.post("/enterprise-contact", async (req, res) => {
//   try {
//     const {
//       firstName,
//       lastName,
//       email,
//       company,
//       companySize,
//       website,
//       useCase,
//     } = req.body;

//     // Validate required fields
//     if (
//       !firstName ||
//       !lastName ||
//       !email ||
//       !company ||
//       !companySize ||
//       !useCase
//     ) {
//       return res.status(400).json({
//         success: false,
//         error:
//           "Missing required fields: firstName, lastName, email, company, companySize, and useCase are all required.",
//       });
//     }

//     // Validate email format
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       return res.status(400).json({
//         success: false,
//         error: "Invalid email format.",
//       });
//     }

//     // Create new enterprise contact entry
//     const newContact = await EnterpriseSchema.create({
//       firstName,
//       lastName,
//       email,
//       company,
//       companySize,
//       website: website || "", // Handle optional field
//       useCase,
//       submissionDate: new Date(),
//     });

//     const userConfirmationTemplate = `
//   <!DOCTYPE html>
//   <html>
//   <head>
//     <style>
//       body {
//         font-family: Arial, sans-serif;
//         line-height: 1.6;
//         color: #333;
//         background-color: #f4f4f4;
//         margin: 0;
//         padding: 0;
//       }
//       .container {
//         max-width: 650px;
//         margin: 30px auto;
//         background: #ffffff;
//         border-radius: 8px;
//         overflow: hidden;
//         box-shadow: 0 4px 8px rgba(0,0,0,0.1);
//       }
//       .header {
//         background-color: #1e293b;
//         color: #ffffff;
//         padding: 20px;
//         text-align: center;
//       }
//       .header h2 { margin: 0; font-size: 22px; }
//       .content { padding: 25px; background-color: #f9fafb; }
//       .content p { margin: 12px 0; font-size: 15px; }
//       .footer {
//         background-color: #f1f5f9;
//         text-align: center;
//         font-size: 12px;
//         padding: 15px;
//         color: #555;
//       }
//       .highlight {
//         background-color: #eef2ff;
//         padding: 12px;
//         border-left: 4px solid #4f46e5;
//         margin: 15px 0;
//         font-style: italic;
//       }
//     </style>
//   </head>
//   <body>
//     <div class="container">
//       <div class="header">
//         <h2>Enterprise Form Submission Received</h2>
//       </div>
//       <div class="content">
//         <p>Hello <strong>${firstName} ${lastName}</strong>,</p>
//         <p>We appreciate you contacting <strong>Devplex Enterprise Solutions</strong>. Your request has been successfully submitted, and our team will review it shortly.</p>
        
//         <div class="highlight">
//           <strong>Your Submission:</strong><br>
//           ${useCase}
//         </div>

//         <p>One of our representatives will reach out to you at the earliest.
//         In the meantime, feel free to reply to this email if you need urgent assistance.</p>

//         <p>Best regards,<br>
//         <strong>The Devplex Enterprise Team</strong></p>
//       </div>
//       <div class="footer">
//         &copy; ${new Date().getFullYear()} Devplex. All Rights Reserved.<br>
//         This is an automated message, please do not reply directly.
//       </div>
//     </div>
//   </body>
//   </html>
// `;


//      const userMailOptions = {
//        from: process.env.SENDER_EMAIL,
//        to: email,
//        subject: "Thank you for contacting Devplex for Enterprise",
//        html: userConfirmationTemplate,
//      };

//      await transporter.sendMail(userMailOptions);


//     // Log the activity
//     await createLog({
//       userId: null,
//       username: `${firstName} ${lastName}`,
//       activity: "ENTERPRISE CONTACT FORM",
//       description: `Enterprise contact form submitted by ${firstName} ${lastName} (${email}) from ${company}. Company size: ${companySize}`,
//       status: "enterprise",
//     });

//     res.status(201).json({
//       success: true,
//       message:
//         "Thank you for your interest! Our enterprise team will contact you soon.",
//       data: {
//         id: newContact._id,
//         firstName: newContact.firstName,
//         lastName: newContact.lastName,
//         email: newContact.email,
//       },
//     });
//   } catch (error) {
//     console.error("Enterprise contact form error:", error);

//     // Handle duplicate entry error (if email is unique in schema)
//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         error: "A contact with this email already exists in our system.",
//       });
//     }

//     // Handle validation errors
//     if (error.name === "ValidationError") {
//       const errors = Object.values(error.errors).map((val) => val.message);
//       return res.status(400).json({
//         success: false,
//         error: `Validation error: ${errors.join(", ")}`,
//       });
//     }

//     res.status(500).json({
//       success: false,
//       error: "An internal server error occurred. Please try again later.",
//     });
//   }
// });



// module.exports = router;


const express = require("express");
const router = express.Router();
const { sendEmail } = require("../config/emailSender"); // Updated import
const { createLog } = require("../utils/activityLogger");
const EnterpriseSchema = require("../models/EnterpriseSchema");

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
            <div class="field" style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #ddd;">
              <span class="field-label">Reply To:</span> ${email}
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send notification to company email
    await sendEmail(
      process.env.SENDER_EMAIL, // Your company email
      `New Contact Form: ${subject || "No Subject"}`,
      contactEmailTemplate
    );

    // Send confirmation email to the user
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

    await sendEmail(
      email,
      "Thank you for contacting Devplex",
      userConfirmationTemplate
    );

    await createLog({
      userId: null,
      username: name,
      activity: "CONTACT FORM",
      description: `Contact form submitted by ${email} with message: ${message}`,
      status: "contact",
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

// Enterprise contact
router.post("/enterprise-contact", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      company,
      companySize,
      website,
      useCase,
    } = req.body;

    // Validate required fields
    if (
      !firstName ||
      !lastName ||
      !email ||
      !company ||
      !companySize ||
      !useCase
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Missing required fields: firstName, lastName, email, company, companySize, and useCase are all required.",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format.",
      });
    }

    // Create new enterprise contact entry
    const newContact = await EnterpriseSchema.create({
      firstName,
      lastName,
      email,
      company,
      companySize,
      website: website || "",
      useCase,
      submissionDate: new Date(),
    });

    const userConfirmationTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            background-color: #f4f4f4; 
            margin: 0; 
            padding: 0; 
          }
          .container { 
            max-width: 650px; 
            margin: 30px auto; 
            background: #ffffff; 
            border-radius: 8px; 
            overflow: hidden; 
            box-shadow: 0 4px 8px rgba(0,0,0,0.1); 
          }
          .header { 
            background-color: #1e293b; 
            color: #ffffff; 
            padding: 20px; 
            text-align: center; 
          }
          .header h2 { margin: 0; font-size: 22px; }
          .content { padding: 25px; background-color: #f9fafb; }
          .content p { margin: 12px 0; font-size: 15px; }
          .footer { 
            background-color: #f1f5f9; 
            text-align: center; 
            font-size: 12px; 
            padding: 15px; 
            color: #555; 
          }
          .highlight {
            background-color: #eef2ff; 
            padding: 12px; 
            border-left: 4px solid #4f46e5; 
            margin: 15px 0; 
            font-style: italic; 
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Enterprise Form Submission Received</h2>
          </div>
          <div class="content">
            <p>Hello <strong>${firstName} ${lastName}</strong>,</p>
            <p>We appreciate you contacting <strong>Devplex Enterprise Solutions</strong>. Your request has been successfully submitted, and our team will review it shortly.</p>
            
            <div class="highlight">
              <strong>Your Submission:</strong><br>
              ${useCase}
            </div>

            <p>One of our representatives will reach out to you at the earliest.  
            In the meantime, feel free to reply to this email if you need urgent assistance.</p>

            <p>Best regards,<br>
            <strong>The Devplex Enterprise Team</strong></p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Devplex. All Rights Reserved.<br>
            This is an automated message, please do not reply directly.
          </div>
        </div>
      </body>
      </html>
    `;

    await sendEmail(
      email,
      "Thank you for contacting Devplex for Enterprise",
      userConfirmationTemplate
    );

    // Log the activity
    await createLog({
      userId: null,
      username: `${firstName} ${lastName}`,
      activity: "ENTERPRISE CONTACT FORM",
      description: `Enterprise contact form submitted by ${firstName} ${lastName} (${email}) from ${company}. Company size: ${companySize}`,
      status: "enterprise",
    });

    res.status(201).json({
      success: true,
      message:
        "Thank you for your interest! Our enterprise team will contact you soon.",
      data: {
        id: newContact._id,
        firstName: newContact.firstName,
        lastName: newContact.lastName,
        email: newContact.email,
      },
    });
  } catch (error) {
    console.error("Enterprise contact form error:", error);

    // Handle duplicate entry error (if email is unique in schema)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "A contact with this email already exists in our system.",
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        error: `Validation error: ${errors.join(", ")}`,
      });
    }

    res.status(500).json({
      success: false,
      error: "An internal server error occurred. Please try again later.",
    });
  }
});

module.exports = router;