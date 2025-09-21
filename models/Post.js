// models/Post.js
const mongoose = require('mongoose');

const VoteSub = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vote: { type: Number, enum: [1, -1] } // 1 = upvote, -1 = downvote
}, { _id: false });

const PostSchema = new mongoose.Schema({
  title:   { type: String, required: true },
  content: { type: String, required: true },
  tags:    { type: [String], default: [] },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  votes:   { type: [VoteSub], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
