const jwt = require("jsonwebtoken");

const generateToken = (userId, role, options = {}) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
  }

  const tokenType = options.tokenType || "access";
  const twoFactorVerified = options.twoFactorVerified === true;
  const challengeId = options.challengeId;

  return jwt.sign(
    { id: String(userId), role, tokenType, twoFactorVerified, ...(challengeId ? { challengeId } : {}) },
    process.env.JWT_SECRET,
    { expiresIn: tokenType === "2fa_pending" ? "5m" : "1d", issuer: "umamigo-api", audience: "umamigo-client" }
  );
};

module.exports = generateToken;
