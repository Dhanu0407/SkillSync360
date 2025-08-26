const express = require('express');
const { getFAQs, addFAQ } = require('../controllers/supportController');
const {protect} = require('../middlewares/authMiddleware')
const {authorizeRoles} = require('../middlewares/roleMiddleware');
const router = express.Router();

// FAQs
router.get('/faqs', protect, authorizeRoles('Admin', 'Manager', 'Employee'), getFAQs);
router.post('/faqs', protect, authorizeRoles('Admin'), addFAQ);

module.exports = router;
