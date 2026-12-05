const express = require('express');
const { createAccount , loginAccount } = require('../controller/user.controller.js');
const router = express.Router();

router.post("/createAccount", createAccount);
router.post("/loginAccount", loginAccount);

module.exports = router;