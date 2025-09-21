// routes/users.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getMe, getUser, getLeaderboard } = require('../controllers/userController');

router.get('/me', auth, getMe);
router.get('/leaderboard', getLeaderboard);
router.get('/:id', getUser);

module.exports = router;
