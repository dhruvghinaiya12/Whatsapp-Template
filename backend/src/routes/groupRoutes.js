const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const authMiddelware = require('../../src/middleware/authMiddelware');

// ========== Create Group ==========
router.post('/create',authMiddelware, groupController.createGroup);

// ========== Get All Groups ==========
router.get('/',authMiddelware, groupController.getAllGroups);

// ========== Get All Groups Dropdown ==========
router.get('/dropdown',authMiddelware, groupController.getAllGroupsDropdown);

// ========== Add Contact to Group ==========
router.post('/add-contact/:groupId', groupController.addContactToGroup);

// ========== Delete Contact from Group ==========
router.post('/remove-contact/:groupId', groupController.deleteContactFromGroup);

// ========== Get Contacts of Group ==========
router.get('/contacts/:id', groupController.getContactsOfGroup);

// ========== Delete Group ==========
router.delete('/:id', groupController.deleteGroup);

// ========== Get Group by Id ==========
router.get('/:id', groupController.getGroupById);


module.exports = router;