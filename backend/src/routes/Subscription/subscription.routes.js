const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/authMiddelware');
const subscriptionController = require('../../controllers/Subscription/subscription.controller');

router.post('/addPlan',authMiddleware, subscriptionController.addPlan);

router.put('/updatePlan/:id',authMiddleware, subscriptionController.updatePlan);

router.delete('/deletePlan/:id', subscriptionController.deletePlan);

router.get('/getAllPlans', subscriptionController.getAllPlans);

module.exports = router;
