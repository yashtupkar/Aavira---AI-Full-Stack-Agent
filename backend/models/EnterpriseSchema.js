// ===== MONGOOSE MODEL (models/EnterpriseContact.js) =====
const mongoose = require("mongoose");

const enterpriseContactSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
 
    },
    email: {
      type: String,
      required: [true, "Work email is required"],
    },
    company: {
      type: String,
      required: [true, "Company name is required"],

    },
    companySize: {
      type: String,
   
    },
    website: {
      type: String,
      validate: {
        validator: function (v) {
          if (!v) return true; // Allow empty values
          // Allow both with and without protocol
          return /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(
            v
          );
        },
        message: "Please enter a valid website URL",
      },
    },
    useCase: {
      type: String,
      required: [true, "Use case information is required"],
  
    },
    consent: {
      type: Boolean,
    },
    status: {
      type: String,
    },
    source: {
      type: String,
      default: "enterprise_contact_form",
    },


  },
  {
    timestamps: true,
    collection: "enterprise_contacts",
  }
);

// Indexes for better query performance
enterpriseContactSchema.index({ email: 1 });
enterpriseContactSchema.index({ company: 1 });
enterpriseContactSchema.index({ status: 1 });
enterpriseContactSchema.index({ createdAt: -1 });



module.exports = mongoose.model("EnterpriseContact", enterpriseContactSchema);
