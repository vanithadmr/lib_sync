const express = require('express');
const router = express.Router();
const twinsController = require('../controllers/twins.controller');

router.post('/twins', twinsController.createTwin);
router.get('/twins/:twinId', twinsController.getTwin);
router.patch('/twins/:twinId', twinsController.updateTwin);

module.exports = router;
