require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const passwordHash = await bcrypt.hash('password123', 10);

  const users = [];
  for (const [username, email, avatarColor] of [
    ['Aarav Sharma', 'aarav@demo.com', '#1a56db'],
    ['Priya Verma', 'priya@demo.com', '#7c3aed'],
    ['Rohan Patel', 'rohan@demo.com', '#0f766e'],
  ]) {
    const user =
      (await User.findOne({ email })) ||
      (await User.create({ username, email, passwordHash, avatarColor }));
    users.push(user);
  }

  if ((await Post.countDocuments()) === 0) {
    const [aarav, priya, rohan] = users;
    await Post.create([
      {
        author: { userId: aarav._id, username: aarav.username, avatarColor: aarav.avatarColor },
        text: 'Welcome to TaskPlanet Social! Post text, photos, or both and say hello below.',
        imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80',
        likes: [
          { userId: priya._id, username: priya.username },
          { userId: rohan._id, username: rohan.username },
        ],
        comments: [
          { userId: priya._id, username: priya.username, avatarColor: priya.avatarColor, text: 'Super clean feed!' },
        ],
      },
      {
        author: { userId: priya._id, username: priya.username, avatarColor: priya.avatarColor },
        text: 'Simple, clean UI beats clutter every single time.',
        likes: [{ userId: aarav._id, username: aarav.username }],
      },
    ]);
    console.log('[Seed] Sample data inserted. Demo login: aarav@demo.com / password123');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
