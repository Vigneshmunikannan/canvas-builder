const express = require('express');
const multer = require('multer');
const canvasController = require('../controllers/canvasController');

const router = express.Router();
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max

router.post('/init', canvasController.initCanvas);
router.post('/add-element', canvasController.addElement);
router.post('/export-pdf', canvasController.exportPdf);
router.post('/upload-image', upload.single('image'), canvasController.uploadImage);

module.exports = router;
