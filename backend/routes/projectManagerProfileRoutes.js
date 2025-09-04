// Skillsync/backend/routes/projectManagerProfileRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/projectManagerProfileController');
const upload = require('../middlewares/upload');
const { protect} = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');



// Create
router.post('/',protect, authorizeRoles('Manager'), upload.single('photo'), ctrl.createPMF);


// Read all
router.get('/',protect, authorizeRoles('Admin'), ctrl.getAllPMFs);


// Read one
router.get('/:id',protect, authorizeRoles('Admin'), ctrl.getPMFById);


// Update
router.put('/:id',protect, authorizeRoles('Manager'), upload.single('photo'), ctrl.updatePMF);

//Patch Update
router.patch('/:id',protect, authorizeRoles('Manager'), upload.single('photo'), ctrl.patchUpdatePMF);


// Delete
router.delete('/:id',protect, authorizeRoles('Manager'), ctrl.deletePMF);


module.exports = router;