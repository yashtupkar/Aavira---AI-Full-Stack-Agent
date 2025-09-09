const mongoose = require("mongoose");

const WaitingListSchema = new mongoose.Schema({

  email: { type: String, required: true, unique: true },

  createdAt: { type: Date, default: Date.now },

});

const WaitingList = mongoose.model("WaitingList", WaitingListSchema);
module.exports = WaitingList;
