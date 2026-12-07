const express = require("express");
const router = express.Router();
const { submitFeedback, getFeedbacks, getMyFeedback } = require("../controller/feedbackController");
const { isLogedIn, restrictTo } = require("../middleware/authmiddleware");

router.get("/", getFeedbacks);                                         
router.get("/mine", isLogedIn, getMyFeedback);                          
router.post("/", isLogedIn, restrictTo("citizen"), submitFeedback);    

module.exports = router;