const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true, trim: true },
    avatarColor: { type: String, default: '#1a56db' },
    text: { type: String, required: true, trim: true, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

// Collection 2 of 2: `posts` (likes & comments embedded — no extra collections)
const postSchema = new mongoose.Schema(
  {
    author: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      username: { type: String, required: true, trim: true },
      avatarColor: { type: String, default: '#1a56db' },
    },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    likes: { type: [likeSchema], default: [] },
    likesCount: { type: Number, default: 0 },
    comments: { type: [commentSchema], default: [] },
    commentsCount: { type: Number, default: 0 },
  },
  { collection: 'posts', timestamps: true, versionKey: false }
);

postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ likesCount: -1, createdAt: -1, _id: -1 });

// Require at least text OR image, and keep counts in sync
postSchema.pre('validate', function syncAndValidate(next) {
  if (!this.text?.trim() && !this.imageUrl?.trim()) {
    this.invalidate('content', 'Please add text or an image to create a post.');
  }
  this.likesCount = this.likes.length;
  this.commentsCount = this.comments.length;
  next();
});

module.exports = mongoose.model('Post', postSchema);
