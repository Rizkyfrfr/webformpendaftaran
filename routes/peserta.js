/**
 * Peserta Routes
 * SIMPLIFIED - Basic upload without excessive security
 */

const express = require('express');
const router = express.Router();
const pesertaController = require('../controllers/pesertaController');
const { uploadPesertaFields, handleUploadError } = require('../middleware/upload-simple');

// POST /api/peserta/register - Register new participant
router.post('/register',
    uploadPesertaFields,
    handleUploadError,
    pesertaController.register
);

// GET /api/peserta/confirmed - Get confirmed participants (public)
router.get('/confirmed', pesertaController.getConfirmedParticipants);

// GET /api/peserta/statistics - Get statistics (public)
router.get('/statistics', pesertaController.getStatistics);

module.exports = router;
