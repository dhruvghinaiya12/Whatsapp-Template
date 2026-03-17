const express = require('express');
const router = express.Router();
const chatController = require('../controllers/messageController');

const authMiddelware = require('../../src/middleware/authMiddelware')

router.post('/send', authMiddelware, chatController.sendMessage);
router.get('/', authMiddelware, chatController.getChatMessages);

module.exports = router;
