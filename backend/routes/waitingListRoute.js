// const express = require("express");
// const WaitingList = require("../models/waitingList");
// const  transporter  = require("../config/nodemailer");
// const { JOIN_WAITING_LIST_TEMPLATE } = require("../config/emailTampletes");
// const router = express.Router();

// router.post("/add-new", async (req, res) => {

//     const { email } = req.body;
//     try {

//         const existingEntry = await WaitingList.findOne({ email });
//         if (existingEntry) {
//            return res.status(200).json({
//              success: true,
//              message:
//                "You are already on our waiting list! We'll notify you when we launch.",
//              data: existingEntry,
//              alreadyExists: true,
//            });
//         }
//         const newEntry = new WaitingList({ email });
//         await newEntry.save();
      

//            const mailOptions = {
//              from: process.env.SENDER_EMAIL,
//              to: newEntry.email,
//              subject: "Thanks for joining the DevPlex waitlist!",
//              html: JOIN_WAITING_LIST_TEMPLATE.replace(
//                "{{email}}",
//                newEntry.email
//              ),
//            };

//         await transporter.sendMail(mailOptions);
        
//           res.json({
//             success: true,
//             message: "Successfully added to the waiting list",
//             data: newEntry,
//           });

        
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: "Error adding to waiting list",
//             error: error.message,
//         });
        
//     }
// });
// module.exports = router;

const express = require("express");
const WaitingList = require("../models/waitingList");
const { sendEmail } = require("../config/emailSender"); // Updated import
const { JOIN_WAITING_LIST_TEMPLATE } = require("../config/emailTampletes");
const router = express.Router();

router.post("/add-new", async (req, res) => {
  const { email } = req.body;
  try {
    const existingEntry = await WaitingList.findOne({ email });
    if (existingEntry) {
      return res.status(200).json({
        success: true,
        message:
          "You are already on our waiting list! We'll notify you when we launch.",
        data: existingEntry,
        alreadyExists: true,
      });
    }

    const newEntry = new WaitingList({ email });
    await newEntry.save();

    // Send email using Brevo API
    await sendEmail(
      newEntry.email,
      "Thanks for joining the DevPlex waitlist!",
      JOIN_WAITING_LIST_TEMPLATE.replace("{{email}}", newEntry.email)
    );

    res.json({
      success: true,
      message: "Successfully added to the waiting list",
      data: newEntry,
    });
  } catch (error) {
    console.error("Waiting list error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding to waiting list",
      error: error.message,
    });
  }
});

module.exports = router;