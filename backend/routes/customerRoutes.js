const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { getProfile, updateProfile } = require("../controllers/customerController");

router.use(auth, role("customer"));
router.get("/profile", getProfile);
router.patch("/profile", updateProfile);

module.exports = router;
