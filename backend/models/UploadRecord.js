const mongoose = require("mongoose");

const uploadRecordSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalName: { type: String, required: true, maxlength: 255 },
    storedName: { type: String, required: true, unique: true },
    mimeType: { type: String, required: true, enum: ["image/png", "image/jpeg", "image/webp", "application/pdf"] },
    sizeBytes: { type: Number, required: true, max: 5 * 1024 * 1024 },
    purpose: { type: String, enum: ["pack-analysis", "private-label", "general"], default: "general" },
    status: { type: String, enum: ["stored", "reviewed"], default: "stored" },
  },
  { timestamps: true }
);

module.exports = mongoose.models.UploadRecord || mongoose.model("UploadRecord", uploadRecordSchema);
