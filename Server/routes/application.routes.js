const express = require('express');
const { createJobApplication, uploadDocument, getApplicationData } = require('../controller/application.controller.js');
const AuthUser = require("../middleware/auth.middleware.js");
const upload = require('../middleware/multer.middleware.js');
const router = express.Router();

router.post("/createJobApplication", AuthUser, createJobApplication);
router.post("/uploadDocument", upload.single('document'),uploadDocument);
router.get("/getApplicationData", AuthUser, getApplicationData);

module.exports = router;