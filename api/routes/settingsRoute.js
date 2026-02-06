const express = require('express');
const { setCurrentTerm, getCurrentTerm, getCurrentBalance, updateCurrentTerm } = require('../controllers/settingsController');

const router = express.Router();

router.post('/add', setCurrentTerm)

// router.put('/', updateCurrentTerm)

// router.get('/get-term', getCurrentTerm)

// router.get('/current-balance', getCurrentBalance)

const { getAdminSettings, updateAdminSettings } = require('../controllers/settingsController');

router.get('/admin', getAdminSettings);
router.put('/admin', updateAdminSettings);

module.exports = router;