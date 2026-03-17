const express = require('express');
const router = express.Router();
const multer = require("multer");
const path = require("path");
const contactController = require('../controllers/contactController');
const authMiddleware = require('../../src/middleware/authMiddelware');
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    if (ext !== ".xlsx") {
      return cb(new Error("Only .xlsx files are allowed"));
    }
    cb(null, true);
  },
});
router.post('/',authMiddleware, contactController.addContact);
router.get('/',authMiddleware, contactController.getAllContacts);
router.get('/export',authMiddleware, contactController.getAllContactsExport);
router.get('/chat',authMiddleware, contactController.chatContacts);
router.get('/:id', contactController.getContactById);
router.put('/unsubscribe/:id', contactController.unSubscribeContect);
router.put('/:id',authMiddleware, contactController.updateContact);
router.delete('/:id', contactController.deleteContact);
router.post('/multipleDelete', contactController.multipleDelete);
router.post("/import-contacts",authMiddleware, upload.single("file"), contactController.importContactsFromExcel);


module.exports = router;
