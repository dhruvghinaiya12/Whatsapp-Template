const express = require('express');
const router = express.Router();
const superAdminControllers = require('../../controllers/SuperAdmin/superAdmin.controller');
const authMiddleware = require('../../middleware/authMiddelware');

router.get('/getAllAdmins', superAdminControllers.getAdmins);

router.get('/getManagers/:id', superAdminControllers.getManagersByAdmin);

router.get('/expired-admins', superAdminControllers.getExpiredAdmins);

router.get('/dashboard', superAdminControllers.superAdminDashboard);

// Super Admin Management Routes
router.post('/add-superadmin', authMiddleware, superAdminControllers.addSuperAdmin);
router.delete('/delete-superadmin/:id', authMiddleware, superAdminControllers.deleteSuperAdmin);
router.put('/update-superadmin/:id', authMiddleware, superAdminControllers.updateSuperAdmin);
router.get('/get-superadmin/:id', authMiddleware, superAdminControllers.getSuperAdminById);
router.get('/get-all-superadmins', authMiddleware, superAdminControllers.getAllSuperAdmins);

module.exports = router;