const express = require('express');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { protect, optionalAuth } = require('../middleware/auth');
const router = express.Router();

// GET all posts
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;
    const { search, tag, author } = req.query;

    const query = { status: 'published' };
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { content: { $regex: search, $options: 'i' } }];
    if (tag) query.tags = tag;
    if (author) query.author = author;

    const [posts, total] = await Promise.all([
      Post.find(query).populate('author', 'username avatar bio').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Post.countDocuments(query)
    ]);

    res.json({ posts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch { res.status(500).json({ message: 'Error fetching posts' }); }
});

// GET my posts
router.get('/my', protect, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .populate('author', 'username avatar').sort({ createdAt: -1 });
    res.json({ posts });
  } catch { res.status(500).json({ message: 'Error fetching posts' }); }
});

// GET single post
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username avatar bio');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.status === 'draft' && (!req.user || post.author._id.toString() !== req.user._id.toString()))
      return res.status(403).json({ message: 'Access denied' });

    await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ post });
  } catch { res.status(500).json({ message: 'Error fetching post' }); }
});

// POST create post
router.post('/', protect, async (req, res) => {
  try {
    const { title, content, tags, coverImage, status, excerpt } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content required' });

    const post = await Post.create({ title, content, tags, coverImage, status, excerpt, author: req.user._id });
    await post.populate('author', 'username avatar');
    res.status(201).json({ message: 'Post created', post });
  } catch (error) {
    if (error.name === 'ValidationError')
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    res.status(500).json({ message: 'Error creating post' });
  }
});

// PUT update post
router.put('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'You can only edit your own posts' });

    const { title, content, tags, coverImage, status, excerpt } = req.body;
    const updates = { title, content, tags, coverImage, status, excerpt };
    Object.keys(updates).forEach(k => updates[k] === undefined && delete updates[k]);

    const updated = await Post.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('author', 'username avatar');
    res.json({ message: 'Post updated', post: updated });
  } catch { res.status(500).json({ message: 'Error updating post' }); }
});

// DELETE post
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'You can only delete your own posts' });

    await Promise.all([Post.findByIdAndDelete(req.params.id), Comment.deleteMany({ post: req.params.id })]);
    res.json({ message: 'Post deleted' });
  } catch { res.status(500).json({ message: 'Error deleting post' }); }
});

// POST toggle like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const liked = post.likes.includes(req.user._id);
    if (liked) post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    else post.likes.push(req.user._id);

    await post.save();
    res.json({ liked: !liked, likesCount: post.likes.length });
  } catch { res.status(500).json({ message: 'Error toggling like' }); }
});

module.exports = router;