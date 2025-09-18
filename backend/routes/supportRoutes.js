const express = require('express');
const { getFAQs, addFAQ, updateFAQ, deleteFAQ } = require('../controllers/supportController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

const router = express.Router();

// FAQs
router.get('/faqs', getFAQs);
router.post('/faqs', protect, authorizeRoles('Admin'), addFAQ);
router.put('/faqs/:id', protect, authorizeRoles('Admin'), updateFAQ);   // Update
router.delete('/faqs/:id', protect, authorizeRoles('Admin'), deleteFAQ); // Delete

module.exports = router;