// controllers/userController.js
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 });
    const comments = await Comment.find({ user: user._id }).sort({ createdAt: -1 });

    res.json({ user, posts, comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 });
    res.json({ user, posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const top = await User.find().sort({ score: -1 }).limit(10).select('username avatar score');
    res.json(top);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
