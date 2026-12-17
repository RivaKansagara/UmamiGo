const jwt = require("jsonwebtoken");
const User = require("../models/User");

const pendingAdminMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Pending admin token required." });
    }
    const decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET, {
      issuer: "umamigo-api",
      audience: "umamigo-client",
    });
    if (decoded.role !== "admin" || decoded.tokenType !== "2fa_pending" || decoded.twoFactorVerified || !decoded.challengeId) {
      return res.status(403).json({ success: false, message: "Invalid 2FA challenge." });
    }
    const user = await User.findById(decoded.id).select("+twoFactorChallengeId");
    if (!user || user.role !== "admin" || user.twoFactorChallengeId !== decoded.challengeId) {
      return res.status(401).json({ success: false, message: "2FA challenge has expired or already been used." });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired 2FA challenge." });
  }
};

module.exports = pendingAdminMiddleware;
