const User = require("../models/User");
const UploadRecord = require("../models/UploadRecord");
const { removeStoredFile } = require("../services/uploadService");
const { formatUpload } = require("./customerController");
const { getDbStatus } = require("../config/db");

const getOverview = async (_req, res) => {
  const [totalUsers, customerCount, adminCount, uploadCount, recent] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ role: "admin" }),
    UploadRecord.countDocuments(),
    UploadRecord.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  return res.json({
    success: true,
    overview: { totalUsers, customerCount, adminCount, uploadCount, database: getDbStatus() },
    recentUploads: recent.map(formatUpload),
  });
};

const getAllUsers = async (_req, res) => {
  const users = await User.find().select("name email role twoFactorEnabled createdAt").sort({ createdAt: -1 }).lean();
  return res.json({
    success: true,
    users: users.map((u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, twoFactorEnabled: Boolean(u.twoFactorEnabled), createdAt: u.createdAt })),
  });
};

const getAllUploads = async (_req, res) => {
  const uploads = await UploadRecord.find().populate("owner", "name email").sort({ createdAt: -1 }).lean();
  return res.json({
    success: true,
    uploads: uploads.map((item) => ({ ...formatUpload(item), owner: item.owner ? { id: String(item.owner._id), name: item.owner.name, email: item.owner.email } : null })),
  });
};

const updateUploadStatus = async (req, res) => {
  const status = String(req.body.status || "");
  if (!["stored", "reviewed"].includes(status)) return res.status(400).json({ success: false, message: "Status must be stored or reviewed." });
  const upload = await UploadRecord.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!upload) return res.status(404).json({ success: false, message: "Upload not found." });
  return res.json({ success: true, message: "Upload status updated.", upload: { id: String(upload._id), originalName: upload.originalName, status: upload.status } });
};

const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  if (String(user._id) === String(req.user.id)) return res.status(400).json({ success: false, message: "You cannot delete your own admin account." });
  if (user.role === "admin") return res.status(403).json({ success: false, message: "Admin accounts cannot be deleted through this endpoint." });
  const uploads = await UploadRecord.find({ owner: user._id });
  for (const upload of uploads) await removeStoredFile(upload.storedName);
  await UploadRecord.deleteMany({ owner: user._id });
  await User.findByIdAndDelete(user._id);
  return res.json({ success: true, message: "User deleted successfully." });
};

module.exports = { getOverview, getAllUsers, getAllUploads, updateUploadStatus, getAllUsersLegacy: getAllUsers, deleteUser };
