

const express = require('express')
const {generateContent} = require('../controllers/geminiController')
const upload = require('../middleware/upload')

const router = express.Router();

router.post("/generate", upload.single("image"), generateContent);

module.exports = router;
