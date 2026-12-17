const User = require("../models/User");
const UploadRecord = require("../models/UploadRecord");

const getProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select("name email role createdAt");
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  const uploads = await UploadRecord.find({ owner: user._id }).sort({ createdAt: -1 }).lean();
  return res.json({
    success: true,
    profile: { id: String(user._id), name: user.name, email: user.email, role: user.role, createdAt: user.createdAt },
    uploads: uploads.map(formatUpload),
  });
};

const updateProfile = async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name || name.length > 100) return res.status(400).json({ success: false, message: "Name must be between 1 and 100 characters." });
  const user = await User.findByIdAndUpdate(req.user.id, { name }, { new: true, runValidators: true }).select("name email role createdAt");
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  return res.json({ success: true, message: "Profile updated successfully.", profile: { id: String(user._id), name: user.name, email: user.email, role: user.role, createdAt: user.createdAt } });
};

function formatUpload(item) {
  return {
    id: String(item._id),
    originalName: item.originalName,
    mimeType: item.mimeType,
    sizeBytes: item.sizeBytes,
    purpose: item.purpose,
    status: item.status,
    createdAt: item.createdAt,
  };
}

module.exports = { getProfile, updateProfile, formatUpload };
