const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../utils/cloudinaryConfig'); // Adjust the path as necessary
const fs = require('fs');
const path = require('path');

// Cloudinary storage configuration
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: 'uploads', // or 'patient_profiles'
    resource_type: 'auto', // auto detects image, video, raw
    public_id: file.originalname.split('.')[0], // Optional: remove extension
  }),
});

const upload = multer({ storage });


// Cloudinary storage configuration for student ID cards
const idCardStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'studentDetails[idCardImage]', // Separate folder for student ID cards
    allowed_formats: ['jpg', 'png', 'jpeg'], // Allowable formats
    filename: (req, file) => {
      return file.originalname; // Use the original file name or generate a unique name
    },
  },
});

// Configure multer with Cloudinary storage for student ID cards
const uploadIdCard = multer({ storage: idCardStorage });

const excelStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../public/patient/excel_files'); // Ensure the directory exists
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true }); // Create the directory if it doesn't exist
    }
    cb(null, dir); // Set the destination directory
  },
  filename: function (req, file, cb) {
    cb(null, 'patients.xlsx'); // Always use the same filename
  },
});


// File filter to accept only Excel files
const excelFileFilter = (req, file, cb) => {
  console.log("filefile", file);
  if (
    file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.mimetype === 'application/vnd.ms-excel'
  ) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only Excel files are allowed.'));
  }
};

// Configure multer for Excel files
const excelUpload = multer({
  storage: excelStorage,
  fileFilter: excelFileFilter,
});

// Cloudinary storage configuration for logos
const logoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'admin_logos', // Separate folder for admin logos
    allowed_formats: ['jpg', 'png', 'jpeg'], // Allowable formats
    filename: (req, file) => {
      return `logo_${Date.now()}_${file.originalname}`; // Generate unique name for logos
    },
  },
});

// Configure multer with Cloudinary storage for logos
const uploadLogo = multer({ storage: logoStorage });
module.exports = { upload, uploadIdCard, excelUpload, uploadLogo };
