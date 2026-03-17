const express = require('express');
const router = express.Router();
const controller = require('../controllers/templateController');

const authMiddelware = require('../../src/middleware/authMiddelware')

router.get('/', authMiddelware, controller.getTemplates);
router.post('/', authMiddelware, controller.createTemplate);
router.delete('/:name', authMiddelware, controller.deleteTemplate);

module.exports = router;
