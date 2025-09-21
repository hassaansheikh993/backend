// routes/posts.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createPost, getPosts, getPost, updatePost, deletePost, votePost
} = require('../controllers/postController');

router.get('/', getPosts);
router.get('/:id', getPost);
router.post('/', auth, createPost);
router.put('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);

// vote: body { vote: 1 } or { vote: -1 }
router.post('/:id/vote', auth, votePost);

module.exports = router;
