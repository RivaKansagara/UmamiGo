const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { generateBase32Secret, verifyTOTP, createOtpAuthUrl } = require("../utils/totp");
const { encryptSecret, decryptSecret } = require("../utils/secretCrypto");

const publicUser = (user, twoFactorVerified = false) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  twoFactorEnabled: Boolean(user.twoFactorEnabled),
  twoFactorVerified: user.role === "admin" ? twoFactorVerified : false,
});

const register = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required." });
    }
    if (name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
      return res.status(400).json({ success: false, message: "Enter a valid name/email and a password of 8–128 characters." });
    }
    const existing = await User.findOne({ email }).lean();
    if (existing) return res.status(409).json({ success: false, message: "Email already registered." });

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: "customer" });
    const token = generateToken(user._id, user.role, { twoFactorVerified: false });
    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Email already registered." });
    return res.status(500).json({ success: false, message: "Unable to register account." });
  }
};

const login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });

    const user = await User.findOne({ email }).select("+password +twoFactorSecret");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    if (user.role === "admin") {
      const challengeId = crypto.randomUUID();
      user.twoFactorChallengeId = challengeId;
      await user.save();
      const tempToken = generateToken(user._id, "admin", { tokenType: "2fa_pending", challengeId });
      return res.status(200).json({
        success: true,
        requiresTwoFactor: true,
        twoFactorSetupRequired: !user.twoFactorEnabled || !user.twoFactorSecret,
        tempToken,
        user: publicUser(user),
      });
    }

    const token = generateToken(user._id, "customer");
    return res.status(200).json({
      success: true,
      requiresTwoFactor: false,
      token,
      user: publicUser(user),
    });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to sign in." });
  }
};

const getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  return res.json({ success: true, user: publicUser(user, req.user.twoFactorVerified === true) });
};

const setupAdmin2FA = async (req, res) => {
  const user = await User.findById(req.user.id).select("+twoFactorSecret +twoFactorPendingSecret +twoFactorChallengeId");
  if (!user || user.role !== "admin") return res.status(404).json({ success: false, message: "Admin account not found." });
  if (user.twoFactorEnabled && user.twoFactorSecret) {
    return res.status(409).json({ success: false, message: "2FA is already enabled. Enter the code from your authenticator app." });
  }

  // Reuse the pending secret while the short-lived setup challenge is valid.
  let pendingSecret = user.twoFactorPendingSecret ? decryptSecret(user.twoFactorPendingSecret) : null;
  if (!pendingSecret) {
    pendingSecret = generateBase32Secret();
    user.twoFactorPendingSecret = encryptSecret(pendingSecret);
    await user.save();
  }
  return res.status(200).json({
    success: true,
    message: "Add this secret to an authenticator app, then verify a current code.",
    secret: pendingSecret,
    otpauthUrl: createOtpAuthUrl({ secret: pendingSecret, email: user.email }),
  });
};

const verifyAdmin2FA = async (req, res) => {
  const code = String(req.body.code || "");
  if (!/^\d{6}$/.test(code)) return res.status(400).json({ success: false, message: "Enter a 6-digit authenticator code." });

  const user = await User.findById(req.user.id).select("+twoFactorSecret +twoFactorPendingSecret");
  if (!user || user.role !== "admin") return res.status(404).json({ success: false, message: "Admin account not found." });

  let secret = null;
  try {
    secret = user.twoFactorEnabled && user.twoFactorSecret
      ? decryptSecret(user.twoFactorSecret)
      : decryptSecret(user.twoFactorPendingSecret);
  } catch {
    return res.status(500).json({ success: false, message: "Unable to read the saved 2FA secret. Contact the project administrator." });
  }

  if (!secret || !verifyTOTP(code, secret)) {
    return res.status(400).json({ success: false, message: "Invalid authenticator code." });
  }

  if (!user.twoFactorEnabled) {
    user.twoFactorSecret = user.twoFactorPendingSecret;
    user.twoFactorPendingSecret = null;
    user.twoFactorEnabled = true;
  }
  // A pending challenge is one-time. Replays are rejected by pendingAdminMiddleware.
  user.twoFactorChallengeId = null;
  await user.save();

  const token = generateToken(user._id, "admin", { twoFactorVerified: true });
  return res.status(200).json({
    success: true,
    message: "Two-factor verification successful.",
    token,
    user: publicUser(user, true),
  });
};

module.exports = { register, login, getMe, setupAdmin2FA, verifyAdmin2FA };
