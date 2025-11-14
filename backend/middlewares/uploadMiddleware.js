const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const configureCloudinary = require("../config/cloudinary");

const cloudinary = configureCloudinary();

// Allowed MIME types
const allowedMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp"
];

// Shared Cloudinary storage logic
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = "misc";

    if (file.fieldname === "resume") {
      folder = "applications/resumes";
    } else if (file.fieldname === "certifications") {
      folder = "applications/certifications";
    } else if (file.fieldname === "attachment") {
      folder = "projects/attachments"; // 👈 always for project files
    }

    return {
      folder,
      resource_type: "auto", // auto-detect type (pdf, doc, image, etc.)
      public_id: `${file.fieldname}_${Date.now()}`
    };
  },
});

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Allowed: pdf, doc, docx, jpg, png, webp"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// ✅ For Applications (resume + certifications)
const applicationUpload = upload.fields([
  { name: "resume", maxCount: 1 },
  { name: "certifications", maxCount: 5 },
]);

// For Courses (videos + pdfs)
const courseUpload = upload.fields([
  { name: "videos", maxCount: 10 },  // Allow up to 10 videos
  { name: "pdfs", maxCount: 5 }      // Allow up to 5 PDFs
]);

//module.exports = { applicationUpload, uploadAttachment, courseUpload };


// ✅ For Project Attachments (single file upload)
const uploadAttachment = upload;

const profileUpload = upload.single("photo");

module.exports = { applicationUpload,uploadAttachment,courseUpload,profileUpload};
