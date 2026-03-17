

const fs = require('fs');
const path = require('path');
const mediaService = require('../services/mediaService');

// exports.uploadSampleMedia = async (req, res) => {
//   try {
//     const originalExt = path.extname(req.file.originalname);
//     const correctPath = `${req.file.path}${originalExt}`;

//     // Rename file to include extension
//     fs.renameSync(req.file.path, correctPath);

//     const mediaId = await mediaService.uploadMediaToMeta(correctPath);

//     fs.unlinkSync(correctPath);

//     res.status(200).json({ success: true, media_id: mediaId });
//   } catch (error) {
//     console.error('Upload Error:', error.message);
//     res.status(500).json({ error: error.message });
//   }
// };



exports.uploadSampleMedia = async (req, res) => {
  try {
    const user = req.user;
    const originalExt = path.extname(req.file.originalname);
    const correctPath = `${req.file.path}${originalExt}`;

    fs.renameSync(req.file.path, correctPath); // Fix extension
    const mediaId = await mediaService.uploadMediaToMeta(correctPath,user);
    fs.unlinkSync(correctPath); 

    res.status(200).json({ success: true, media_id: mediaId });
  } catch (err) {
    console.error('Upload Error:', err.message);
    res.status(500).json({ error: err.message });
  }
};


exports.uploadMedia = async (req, res) => {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    return res.status(200).json({
      message: 'File uploaded successfully',
      fileUrl: req.file.path,           // Public Cloudinary URL
      fileType: req.file.mimetype,      // e.g., image/png, video/mp4
      fileName: req.file.originalname   // Original file name
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
};

