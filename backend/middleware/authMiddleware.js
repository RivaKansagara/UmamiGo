const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Access token required." });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "umamigo-api",
      audience: "umamigo-client",
    });
    if (decoded.tokenType !== "access") {
      return res.status(401).json({ success: false, message: "A verified access token is required." });
    }
    if (decoded.role === "admin" && decoded.twoFactorVerified !== true) {
      return res.status(403).json({ success: false, message: "Admin 2FA verification required." });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
};

module.exports = authMiddleware;
