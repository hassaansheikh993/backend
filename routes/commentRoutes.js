const express = require("express");
const { createComment, updateComment, deleteComment, voteComment, getCommentsByPost } = require("../controllers/commentController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/:postId", auth, createComment);
router.put("/:id", auth, updateComment);
router.delete("/:id", auth, deleteComment);
router.post("/:id/vote", auth, voteComment);
router.get("/", getCommentsByPost);

module.exports = router;
