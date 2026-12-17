const path = require("path");
const fs = require("fs/promises");
const UploadRecord = require("../models/UploadRecord");
const { uploadDirectory, detectMimeType, removeStoredFile } = require("../services/uploadService");
const { formatUpload } = require("./customerController");

const allowedPurposes = new Set(["pack-analysis", "private-label", "general"]);

const createUpload = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "Choose a file to upload." });
  try {
    const buffer = await fs.readFile(req.file.path);
    const actualMime = detectMimeType(buffer);
    if (!actualMime || actualMime !== req.file.mimetype) {
      await removeStoredFile(req.file.filename);
      return res.status(400).json({ success: false, message: "File content does not match an allowed file type." });
    }
    if (req.body.purpose && !allowedPurposes.has(req.body.purpose)) {
      await removeStoredFile(req.file.filename);
      return res.status(400).json({ success: false, message: "Invalid upload purpose." });
    }
    const purpose = req.body.purpose || "general";
    const originalName = path.basename(req.file.originalname).replace(/[\\r\\n\\0]/g, "").slice(0, 255) || "upload";
    const record = await UploadRecord.create({
      owner: req.user.id,
      originalName,
      storedName: req.file.filename,
      mimeType: actualMime,
      sizeBytes: req.file.size,
      purpose,
    });
    return res.status(201).json({ success: true, message: "File uploaded successfully.", upload: formatUpload(record) });
  } catch {
    await removeStoredFile(req.file.filename).catch(() => {});
    return res.status(500).json({ success: false, message: "Unable to save uploaded file." });
  }
};

const listMyUploads = async (req, res) => {
  const records = await UploadRecord.find({ owner: req.user.id }).sort({ createdAt: -1 }).lean();
  return res.json({ success: true, uploads: records.map(formatUpload) });
};

const deleteUpload = async (req, res) => {
  const record = await UploadRecord.findById(req.params.id);
  if (!record) return res.status(404).json({ success: false, message: "Upload not found." });
  if (req.user.role !== "admin" && String(record.owner) !== String(req.user.id)) {
    return res.status(403).json({ success: false, message: "You cannot remove another user's file." });
  }
  await removeStoredFile(record.storedName);
  await record.deleteOne();
  return res.json({ success: true, message: "Upload removed successfully." });
};

const handleUploadError = (error, _req, res, _next) => {
  if (error instanceof Error && error.name === "MulterError") {
    const message = error.code === "LIMIT_FILE_SIZE" ? "File must be 5 MB or smaller." : "Upload rejected.";
    return res.status(400).json({ success: false, message });
  }
  if (error) return res.status(400).json({ success: false, message: error.message || "Upload rejected." });
  return res.status(400).json({ success: false, message: "Upload rejected." });
};

module.exports = { createUpload, listMyUploads, deleteUpload, handleUploadError };
