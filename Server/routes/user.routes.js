const express = require('express');
const { createAccount , loginAccount , getUserDetails , editUserDetails, uploadAvatar } = require('../controller/user.controller.js');
const AuthUser = require('../middleware/auth.middleware.js');
const router = express.Router();

router.post("/createAccount", createAccount);
router.post("/loginAccount", loginAccount);
router.get("/getUserDetails", AuthUser, getUserDetails);
router.post("/editUserDetails", AuthUser, editUserDetails);
router.post("/uploadAvatar", AuthUser, uploadAvatar);

module.exports = router;