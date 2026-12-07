const express = require("express");
const router = express.Router();
const { getEmployees, removeEmployee } = require("../controller/adminController");
const { isLogedIn, restrictTo } = require("../middleware/authmiddleware");

router.get("/employees", isLogedIn, restrictTo("admin"), getEmployees);
router.delete("/employees/:id", isLogedIn, restrictTo("admin"), removeEmployee);

module.exports = router;