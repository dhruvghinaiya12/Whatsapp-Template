const express = require('express');
const router = express.Router();
const branchController = require('../../controllers/master/master.branch.controller');
const dashboardController = require('../../controllers/master/master.dashboard.controller');
const authMiddleware = require('../../middleware/authMiddelware');

// ========== Branch APIs Routes ==========

router.post('/addBranch', authMiddleware, branchController.addBranch);

router.get('/getAllBranches', authMiddleware, branchController.getAllBranches);

router.get('/dropDownGetAllBranches', authMiddleware, branchController.dropDownGetAllBranches);

router.get('/getBranchById/:id', authMiddleware, branchController.getBranchById);

router.put('/updateBranch', authMiddleware, branchController.updateBranch);

router.delete('/deleteBranch/:id', authMiddleware, branchController.deleteBranch);

router.get('/searchBranch', authMiddleware, branchController.searchBranch);

router.get('/searchBranchForDropDown', authMiddleware, branchController.searchBranchForDropDown);

// ======== Dashboard Route ========

router.get('/DashboardCount', authMiddleware, dashboardController.dashboardCounts);

module.exports = router;