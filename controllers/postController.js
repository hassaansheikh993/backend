// controllers/postController.js
const Post = require('../models/Post');
const User = require('../models/User');

const UPVOTE_POINTS_AUTHOR = 10;
const UPVOTE_POINTS_VOTER = 2;
const DOWNVOTE_POINTS_AUTHOR = -2;

exports.createPost = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const post = await Post.create({
      title,
      content,
      tags: tags || [],
      user: req.userId
    });
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username avatar score')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('user', 'username avatar score');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.userId) return res.status(403).json({ message: 'Not allowed' });

    const { title, content, tags } = req.body;
    post.title = title ?? post.title;
    post.content = content ?? post.content;
    post.tags = tags ?? post.tags;

    await post.save();
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.userId) return res.status(403).json({ message: 'Not allowed' });

    await post.deleteOne();
    res.json({ message: 'Post removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Vote on a post:
 * - body { vote: 1 } for upvote, { vote: -1 } for downvote
 * Rules:
 * - Upvote → author +10, voter +2
 * - Downvote → author -2
 * - Changing vote reverts previous effect
 * - Users cannot vote on their own posts
 */
exports.votePost = async (req, res) => {
  try {
    const { vote } = req.body; // must be 1 or -1
    if (![1, -1].includes(vote)) {
      return res.status(400).json({ message: "vote must be 1 or -1" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.user.toString() === req.userId) {
      return res.status(400).json({ message: "Cannot vote your own post" });
    }

    // find if this user already voted
    const idx = post.votes.findIndex(v => v.user.toString() === req.userId);
    const prevVote = idx >= 0 ? post.votes[idx].vote : 0;

    // revert previous
    if (prevVote === 1) {
      await User.findByIdAndUpdate(post.user, { $inc: { score: -10 } });
      await User.findByIdAndUpdate(req.userId, { $inc: { score: -2 } });
    } else if (prevVote === -1) {
      await User.findByIdAndUpdate(post.user, { $inc: { score: 2 } });
    }

    // apply new
    if (idx >= 0) {
      post.votes[idx].vote = vote;
    } else {
      post.votes.push({ user: req.userId, vote });
    }

    if (vote === 1) {
      await User.findByIdAndUpdate(post.user, { $inc: { score: 10 } });
      await User.findByIdAndUpdate(req.userId, { $inc: { score: 2 } });
    } else if (vote === -1) {
      await User.findByIdAndUpdate(post.user, { $inc: { score: -2 } });
    }
// revert previous
if (prevVote === 1) {
  await User.findByIdAndUpdate(post.user, { $inc: { score: -UPVOTE_POINTS_AUTHOR } });
  await User.findByIdAndUpdate(req.userId, { $inc: { score: -UPVOTE_POINTS_VOTER } });
} else if (prevVote === -1) {
  await User.findByIdAndUpdate(post.user, { $inc: { score: -DOWNVOTE_POINTS_AUTHOR } });
}


    await post.save();

    // return updated post with populated user
    const updated = await Post.findById(req.params.id).populate("user", "username avatar score");
    res.json(updated);
  } catch (err) {
    console.error("Vote error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

