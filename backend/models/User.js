const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "admin"], default: "customer", index: true },
    twoFactorSecret: { type: String, default: null, select: false },
    twoFactorChallengeId: { type: String, default: null, select: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorPendingSecret: { type: String, default: null, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
