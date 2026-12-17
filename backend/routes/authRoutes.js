const express = require("express");
const router = express.Router();
const { register, login, getMe, setupAdmin2FA, verifyAdmin2FA } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const pendingAdminMiddleware = require("../middleware/pendingAdminMiddleware");
const rateLimit = require("../middleware/rateLimit");
const loginLimit = rateLimit({ max: 10 });
const twoFactorLimit = rateLimit({ max: 8, keyGenerator: (req) => req.ip || req.socket.remoteAddress || "unknown" });

router.post("/register", register);
router.post("/login", loginLimit, login);
router.get("/me", authMiddleware, getMe);
router.post("/2fa/setup", pendingAdminMiddleware, setupAdmin2FA);
router.post("/2fa/verify", twoFactorLimit, pendingAdminMiddleware, verifyAdmin2FA);

module.exports = router;
