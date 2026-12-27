const mongoose = require('mongoose');

// Collection 1 of 2: `users`
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 3, maxlength: 30 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatarColor: { type: String, default: '#1a56db' },
  },
  { collection: 'users', timestamps: true, versionKey: false }
);

module.exports = mongoose.model('User', userSchema);
