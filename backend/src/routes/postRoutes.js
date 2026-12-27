const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();
const MAX_DATA_URL_LENGTH = 4 * 1024 * 1024; // ~3 MB image

const isValidImage = (src) => {
  if (!src) return true;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(src)) {
    return src.length <= MAX_DATA_URL_LENGTH;
  }
  try {
    const url = new URL(src);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const formatPost = (post, userId = null) => {
  const me = userId ? userId.toString() : null;
  const likes = post.likes || [];
  const comments = post.comments || [];
  return {
    id: post._id.toString(),
    author: {
      userId: post.author.userId.toString(),
      username: post.author.username,
      avatarColor: post.author.avatarColor || '#1a56db',
    },
    text: post.text || '',
    imageUrl: post.imageUrl || '',
    likesCount: likes.length,
    likedByMe: me ? likes.some((l) => l.userId.toString() === me) : false,
    likedBy: likes.map((l) => ({ userId: l.userId.toString(), username: l.username })),
    commentsCount: comments.length,
    comments: comments.map((c) => ({
      id: c._id.toString(),
      userId: c.userId.toString(),
      username: c.username,
      avatarColor: c.avatarColor || '#1a56db',
      text: c.text,
      createdAt: c.createdAt,
    })),
    createdAt: post.createdAt,
  };
};

// GET /api/posts — Paginated public feed
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const filter = req.query.filter || 'all';
    const search = String(req.query.search || '').trim();

    const query = {};
    if (filter === 'mine') {
      if (!req.user) return res.status(401).json({ message: 'Log in to view your posts.' });
      query['author.userId'] = req.user._id;
    } else if (filter === 'images') {
      query.imageUrl = { $ne: '' };
    }
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ text: regex }, { 'author.username': regex }];
    }

    const sort =
      req.query.sort === 'popular'
        ? { likesCount: -1, createdAt: -1, _id: -1 }
        : { createdAt: -1, _id: -1 };

    const [posts, totalPosts] = await Promise.all([
      Post.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(query),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalPosts / limit));
    return res.json({
      posts: posts.map((p) => formatPost(p, req.user?._id)),
      pagination: { page, limit, totalPosts, totalPages, hasNextPage: page < totalPages },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/posts — Create text, image, or both
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const text = String(req.body?.text || '').trim();
    const imageUrl = String(req.body?.imageUrl || '').trim();

    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'Add some text or an image before posting.' });
    }
    if (!isValidImage(imageUrl)) {
      return res.status(400).json({ message: 'Provide a valid image URL or image under 3 MB.' });
    }

    const post = await Post.create({
      author: {
        userId: req.user._id,
        username: req.user.username,
        avatarColor: req.user.avatarColor,
      },
      text,
      imageUrl,
    });

    return res.status(201).json({ post: formatPost(post, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/posts/:id — Author only
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    if (post.author.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }
    await post.deleteOne();
    return res.json({ message: 'Post deleted.' });
  } catch (err) {
    return next(err);
  }
});

// POST /api/posts/:id/like — Toggle like and store username
router.post('/:id/like', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }
    const { _id: userId, username } = req.user;

    let post = await Post.findOneAndUpdate(
      { _id: req.params.id, 'likes.userId': userId },
      { $pull: { likes: { userId } }, $inc: { likesCount: -1 } },
      { new: true }
    );
    if (!post) {
      post = await Post.findOneAndUpdate(
        { _id: req.params.id, 'likes.userId': { $ne: userId } },
        { $push: { likes: { userId, username, createdAt: new Date() } }, $inc: { likesCount: 1 } },
        { new: true }
      );
    }
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    return res.json({ post: formatPost(post, userId) });
  } catch (err) {
    return next(err);
  }
});

// POST /api/posts/:id/comments — Add comment and store username
router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty.' });

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            userId: req.user._id,
            username: req.user.username,
            avatarColor: req.user.avatarColor,
            text: text.slice(0, 500),
            createdAt: new Date(),
          },
        },
        $inc: { commentsCount: 1 },
      },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    return res.status(201).json({ post: formatPost(post, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/posts/:id/comments/:commentId
router.delete('/:id/comments/:commentId', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    const me = req.user._id.toString();
    if (comment.userId.toString() !== me && post.author.userId.toString() !== me) {
      return res.status(403).json({ message: 'Not allowed to delete this comment.' });
    }

    comment.deleteOne();
    post.commentsCount = post.comments.length;
    await post.save();

    return res.json({ post: formatPost(post, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
