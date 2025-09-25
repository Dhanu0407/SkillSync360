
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
    // Allowed file types (images, videos, audio, docs, archives)
    const allowedFormats = [
      "jpg", "jpeg", "png", "gif", "webp",
      "mp4", "mov", "avi", "mkv", "webm",
      "mp3", "wav", "ogg", "aac", "opus",
      "pdf", "doc", "docx", "txt",
      "zip", "rar", "7z"
    ];
    // Extract file extension more safely
    let ext = '';
    if (file.originalname && file.originalname.includes('.')) {
      ext = file.originalname.split(".").pop().toLowerCase();
    } else {
      // If no extension in filename, try to determine from MIME type
      if (file.mimetype.includes('webm')) {
        ext = 'webm';
      } else if (file.mimetype.includes('opus')) {
        ext = 'opus';
      } else if (file.mimetype.includes('audio/')) {
        ext = 'audio';
      }
    }
    
    // Check MIME type for audio files
    const isAudioWebm = file.mimetype === 'audio/webm' || file.mimetype === 'audio/webm;codecs=opus' || file.mimetype.includes('audio/webm');
    const isAllowedByExt = allowedFormats.includes(ext);
    const isAllowedByMime = isAudioWebm || file.mimetype.includes('audio/');
    
    console.log('Upload middleware - File details:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      extractedExt: ext,
      isAllowedByExt,
      isAllowedByMime,
      isAudioWebm
    });

    if (!isAllowedByExt && !isAllowedByMime) {
      console.error('File type rejected:', { ext, allowedFormats, mimetype: file.mimetype });
      throw new Error("Invalid file type.");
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
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});

module.exports = upload;