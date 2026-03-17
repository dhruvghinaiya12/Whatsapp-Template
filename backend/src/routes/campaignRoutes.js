// routes/campaignRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/campaignController');
const authMiddleware = require('../../src/middleware/authMiddelware');
// const messageController = require('../controllers/messageController');
// router.post('/send-bulk-message', messageController.sendBulk);
router.post('/send-campaign',authMiddleware, controller.sendCampaign);
router.get('/report',authMiddleware, controller.getCampaignReport);
router.get('/allCampaigns',authMiddleware, controller.getAllCampaign);
router.get('/logs/:campaignId', controller.getCampaignLogs);
router.get('/dashboard/summary',authMiddleware, controller.getDashboardSummary);

router.get('/:id/report',authMiddleware, controller.getCampaignReports);
router.post("/send-single-message",authMiddleware, controller.sendSingleMessage);

module.exports = router;
