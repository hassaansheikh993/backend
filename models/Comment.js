// models/Comment.js
const mongoose = require('mongoose');

const VoteSub = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vote: { type: Number, enum: [1, -1] }
}, { _id: false });

const CommentSchema = new mongoose.Schema({
  postId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  content: { type: String, required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  votes:   { type: [VoteSub], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Comment', CommentSchema);
