// routes/comments.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createComment, voteComment, getCommentsByPost } = require('../controllers/commentController');

// ✅ New route to fetch comments by postId
router.get('/', getCommentsByPost);


// create comment on a post
router.post('/:postId', auth, createComment);

// vote on comment
router.post('/vote/:id', auth, voteComment);

module.exports = router;
