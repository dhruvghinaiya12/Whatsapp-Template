const express = require('express');
const router = express.Router();
const apiSetupController = require('../controllers/apiSetupController');
const authMiddelware = require('../middleware/authMiddelware');
router.post('/create', apiSetupController.createApiSetup);
router.put('/update/:id', apiSetupController.updateApiSetup);
router.get('/',authMiddelware, apiSetupController.getApiSetup);
router.post('/long-lived-token', apiSetupController.getLongLivedToken);


module.exports = router;
