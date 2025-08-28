
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("cloudinary").v2;

// ✅ Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,   // e.g. "demo"
  api_key: process.env.CLOUDINARY_API_KEY,         // from Cloudinary dashboard
  api_secret: process.env.CLOUDINARY_API_SECRET,   // keep it safe!
});

// ✅ Storage config for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    // Allowed file types
    const allowedFormats = ["jpg", "jpeg", "png", "pdf", "doc", "docx"];
    const ext = file.originalname.split(".").pop().toLowerCase();

    if (!allowedFormats.includes(ext)) {
      throw new Error("Invalid file type. Only JPG, PNG, PDF, DOC, DOCX allowed.");
    }

    return {
      folder: "uploads", // ✅ Cloudinary folder
      format: ext,       // keep same file extension
      public_id: file.fieldname + "-" + Date.now(), // custom name
      resource_type: "auto", // let Cloudinary handle type (image, raw, video, etc.)
    };
  },
});

// ✅ Multer middleware
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

module.exports = upload;
