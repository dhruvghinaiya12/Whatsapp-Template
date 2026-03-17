const express = require('express');
const multer = require('multer');
const router = express.Router();
const {upload} = require('../middleware/upload');
const authMiddelware = require('../../src/middleware/authMiddelware');
const mediaController = require('../controllers/mediaController');

const uploads = multer({ dest: 'uploads/' });

router.post('/upload-sample-media',authMiddelware, uploads.single('file'), mediaController.uploadSampleMedia);
router.post('/upload',upload.single('file'), mediaController.uploadMedia);

module.exports = router;
