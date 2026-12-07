const Feedback = require("../models/Feedback");
const User = require("../models/User");


module.exports.submitFeedback = async (req, res) => {
  try {
    const { rating, message } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Please give a rating between 1 and 5" });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Please write your review" });
    }

    const user = await User.findById(req.user.userId).select("name city ward");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const location = [user.ward, user.city].filter(Boolean).join(", ");

    // upsert = update if this user already reviewed, otherwise create
    const feedback = await Feedback.findOneAndUpdate(
      { user: user._id },
      { name: user.name, location, rating, message: message.trim() },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(200).json({ message: "Thank you for your feedback!", feedback });
  } catch (err) {
    console.log("Submit feedback error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports.getFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .select("name location rating message") 
      .sort({ updatedAt: -1 })
      .limit(6);

    res.status(200).json({ feedbacks });
  } catch (err) {
    console.log("Get feedbacks error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports.getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findOne({ user: req.user.userId });
    res.status(200).json({ feedback }); // null if they haven't reviewed yet
  } catch (err) {
    console.log("Get my feedback error:", err);
    res.status(500).json({ message: "Server error" });
  }
};