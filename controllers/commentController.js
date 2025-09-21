// controllers/commentController.js
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const User = require('../models/User');

const UPVOTE_POINTS_AUTHOR = 5; // comment upvote -> +5 to author
const UPVOTE_POINTS_VOTER = 2;  // voter gets +2 when giving upvote
const DOWNVOTE_POINTS_AUTHOR = -2;

exports.createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = await Comment.create({
      postId,
      content,
      user: req.userId
    });

    res.json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ Update Comment
exports.updateComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.user.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    comment.content = content ?? comment.content;
    await comment.save();

    res.json({ message: "Comment updated", comment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete Comment
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.user.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await comment.deleteOne();

    res.json({ message: "Comment deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.voteComment = async (req, res) => {
  try {
    const { vote } = req.body; // 1 or -1
    if (![1, -1].includes(vote)) return res.status(400).json({ message: 'vote must be 1 or -1' });

    const comment = await Comment.findById(req.params.id).populate('user');
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.user._id.toString() === req.userId) {
      return res.status(400).json({ message: 'Cannot vote your own comment' });
    }

    const voter = await User.findById(req.userId);
    const author = await User.findById(comment.user._id);

    const idx = comment.votes.findIndex(v => v.user.toString() === req.userId);
    const prevVote = idx >= 0 ? comment.votes[idx].vote : 0;

    if (prevVote === vote) return res.status(400).json({ message: 'Already voted' });

    // revert previous
    if (prevVote === 1) {
      author.score -= UPVOTE_POINTS_AUTHOR;
      voter.score -= UPVOTE_POINTS_VOTER;
    } else if (prevVote === -1) {
      author.score += 2; // revert -2
    }

    // apply new
    if (idx >= 0) comment.votes[idx].vote = vote;
    else comment.votes.push({ user: req.userId, vote });

    if (vote === 1) {
      author.score += UPVOTE_POINTS_AUTHOR;
      voter.score += UPVOTE_POINTS_VOTER;
    } else {
      author.score += DOWNVOTE_POINTS_AUTHOR;
    }

    await author.save();
    await voter.save();
    await comment.save();

    res.json({ message: 'Vote recorded', comment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.query;
    if (!postId) return res.status(400).json({ message: "postId query missing" });

    const comments = await Comment.find({ postId })
      .populate("user", "username avatar");
    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
