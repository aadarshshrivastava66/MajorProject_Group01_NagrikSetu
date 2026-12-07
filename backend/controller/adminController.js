const User = require("../models/User");
const Issue = require("../models/Issue");


module.exports.getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: { $in: ["gov", "fieldworker"] } })
      .select("name email city department role")
      .sort({ createdAt: -1 });

    res.status(200).json({ employees });
  } catch (err) {
    console.log("Get employees error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports.removeEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    
    if (employee.role !== "gov" && employee.role !== "fieldworker") {
      return res.status(400).json({ message: "Only employees can be removed" });
    }

    
    if (employee.role === "fieldworker") {
      await Issue.updateMany(
        { assignedTo: employee._id, status: { $nin: ["Resolved", "Closed"] } },
        { $set: { assignedTo: null, assignedBy: null, status: "Acknowledged" } }
      );
    }

    await User.findByIdAndDelete(employee._id);

    res.status(200).json({ message: "Employee removed successfully" });
  } catch (err) {
    console.log("Remove employee error:", err);
    res.status(500).json({ message: "Server error" });
  }
};