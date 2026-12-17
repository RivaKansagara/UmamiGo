const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { uploadSingle } = require("../services/uploadService");
const { createUpload, listMyUploads, deleteUpload, handleUploadError } = require("../controllers/uploadController");

router.use(auth);
router.post("/", (req, res, next) => uploadSingle(req, res, (error) => error ? handleUploadError(error, req, res, next) : next()), createUpload);
router.get("/mine", listMyUploads);
router.delete("/:id", deleteUpload);

module.exports = router;
