const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const { MAX_FILE_SIZE, ALLOWED_MIME_TYPES, detectMimeType } = require("../utils/fileValidation");

const uploadDirectory = path.resolve(__dirname, "..", "uploads");

async function ensureUploadDirectory() {
  await fs.mkdir(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: async (_req, _file, callback) => {
    try {
      await ensureUploadDirectory();
      callback(null, uploadDirectory);
    } catch (error) {
      callback(error);
    }
  },
  filename: (_req, _file, callback) => callback(null, `${crypto.randomUUID()}.upload`),
});

const uploadSingle = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return callback(new Error("Only PNG, JPG, WEBP and PDF files are allowed."));
    }
    callback(null, true);
  },
}).single("file");

async function removeStoredFile(filename) {
  if (!filename || path.basename(filename) !== filename) return;
  try {
    await fs.unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

module.exports = { uploadDirectory, MAX_FILE_SIZE, uploadSingle, detectMimeType, removeStoredFile };
