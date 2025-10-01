// routes/certificateRoutes.js
const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');

router.post('/:userId/:courseId/generate', certificateController.generateCertificate);
router.post('/:userId/:courseId/force-generate', certificateController.forceGenerateCertificate);
router.get('/:userId/certificates', certificateController.getUserCertificates);
router.get('/:certificateId/download', certificateController.downloadCertificate);
router.get('/:certificateId/view', certificateController.viewCertificate);
router.post('/verify', certificateController.verifyCertificate);

module.exports = router;