const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { getOverview, getAllUsers, getAllUploads, updateUploadStatus, deleteUser } = require("../controllers/adminController");

router.use(auth, role("admin"));
router.get("/overview", getOverview);
router.get("/users", getAllUsers);
router.get("/uploads", getAllUploads);
router.patch("/uploads/:id/status", updateUploadStatus);
router.delete("/users/:id", deleteUser);

// Backward-compatible dashboard endpoint retained for the earlier API.
router.get("/dashboard", (req, res) => res.json({ success: true, message: "Welcome to Admin Dashboard", user: req.user }));

module.exports = router;
