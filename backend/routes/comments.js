const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');
const router = express.Router();

// GET comments for a post
router.get('/post/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId, parentComment: null })
      .populate('author', 'username avatar').sort({ createdAt: -1 });

    const withReplies = await Promise.all(comments.map(async (c) => {
      const replies = await Comment.find({ parentComment: c._id })
        .populate('author', 'username avatar').sort({ createdAt: 1 });
      return { ...c.toObject(), replies };
    }));

    res.json({ comments: withReplies });
  } catch { res.status(500).json({ message: 'Error fetching comments' }); }
});

// POST add comment
router.post('/', protect, async (req, res) => {
  try {
    const { content, postId, parentCommentId } = req.body;
    if (!content || !postId) return res.status(400).json({ message: 'Content and postId required' });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = await Comment.create({
      content, post: postId, author: req.user._id, parentComment: parentCommentId || null
    });
    await comment.populate('author', 'username avatar');
    res.status(201).json({ message: 'Comment added', comment });
  } catch { res.status(500).json({ message: 'Error adding comment' }); }
});

// PUT edit comment
router.put('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'You can only edit your own comments' });

    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Content required' });
    comment.content = content;
    await comment.save();
    await comment.populate('author', 'username avatar');
    res.json({ message: 'Comment updated', comment });
  } catch { res.status(500).json({ message: 'Error updating comment' }); }
});

// DELETE comment
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'You can only delete your own comments' });

    await Promise.all([Comment.findByIdAndDelete(req.params.id), Comment.deleteMany({ parentComment: req.params.id })]);
    res.json({ message: 'Comment deleted' });
  } catch { res.status(500).json({ message: 'Error deleting comment' }); }
});

// POST like comment
router.post('/:id/like', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const liked = comment.likes.includes(req.user._id);
    if (liked) comment.likes = comment.likes.filter(id => id.toString() !== req.user._id.toString());
    else comment.likes.push(req.user._id);

    await comment.save();
    res.json({ liked: !liked, likesCount: comment.likes.length });
  } catch { res.status(500).json({ message: 'Error toggling like' }); }
});

module.exports = router;