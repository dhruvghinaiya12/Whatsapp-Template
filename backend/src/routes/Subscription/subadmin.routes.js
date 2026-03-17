const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/authMiddelware');
const { uploadLogo } = require('../../middleware/upload');

const subAdminController = require('../../controllers/Subscription/subadmin.controller');

router.post('/registerSubAdmin', uploadLogo.single('logo'), authMiddleware, subAdminController.registerSubAdmin);

router.post('/loginSubAdmin', subAdminController.loginSubAdmin);

router.delete('/deleteSubAdmin/:id', subAdminController.deleteSubAdmin);

router.put('/updateSubAdmin/:id', uploadLogo.single('logo'), authMiddleware, subAdminController.updateSubAdmin);

// Extra Admin Routes
router.post('/add-extra-admin', authMiddleware, subAdminController.addExtraAdmin);
router.put('/update-extra-admin/:id', authMiddleware, subAdminController.updateExtraAdmin);
router.delete('/delete-extra-admin/:id', authMiddleware, subAdminController.deleteExtraAdmin);
router.get('/get-extra-admin/:id', authMiddleware, subAdminController.getExtraAdmin);
router.get('/get-all-extra-admin', authMiddleware, subAdminController.getAllExtraAdmin);

// change password
router.post('/request-change-password', authMiddleware, subAdminController.requestPasswordChange);

router.post('/verify-otp', authMiddleware, subAdminController.verifyOtpAndChangePassword);

module.exports = router;