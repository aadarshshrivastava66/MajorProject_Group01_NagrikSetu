const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true, // one review per citizen
  },
  name: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    default: "",
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 300,
  },
}, { timestamps: true });

module.exports = mongoose.model("Feedback", feedbackSchema);