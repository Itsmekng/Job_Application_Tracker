const express = require('express');
const { createJobApplication, uploadDocument, getApplicationData, deleteApplication, getSingleApplication, getChartData, getChartData2, setReminder } = require('../controller/application.controller.js');
const AuthUser = require("../middleware/auth.middleware.js");
const upload = require('../middleware/multer.middleware.js');
const router = express.Router();

router.post("/createJobApplication", AuthUser, createJobApplication);
router.post("/uploadDocument", upload.single('document'),uploadDocument);
router.get("/getApplicationData", AuthUser, getApplicationData);
router.post("/deleteApplication", AuthUser, deleteApplication);
router.post("/getSingleApplication", AuthUser, getSingleApplication);
router.get("/getChartData", AuthUser, getChartData);
router.get("/getChartData2", AuthUser, getChartData2);
router.post("/setReminder", AuthUser, setReminder);

module.exports = router;