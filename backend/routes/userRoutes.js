const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { register, login, getMe } = require("../controllers/authController");
const { getProfile } = require("../controllers/customerController");

router.post("/register", register);
router.post("/login", login);
router.get("/profile", auth, getProfile);

module.exports = router;
