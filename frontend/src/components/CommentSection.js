import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './CommentSection.css';

export default function CommentSection({ postId }) {
  const { user, API } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchComments(); }, [postId]);

  const fetchComments = async () => {
    try {
      const res = await API.get(`/comments/post/${postId}`);
      setComments(res.data.comments);
    } catch { toast.error('Failed to load comments'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const res = await API.post('/comments', { content: newComment, postId });
      setComments(prev => [{ ...res.data.comment, replies: [] }, ...prev]);
      setNewComment('');
      toast.success('Comment posted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleReply = async (e, parentId) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await API.post('/comments', { content: replyContent, postId, parentCommentId: parentId });
      setComments(prev => prev.map(c => c._id === parentId ? { ...c, replies: [...(c.replies || []), res.data.comment] } : c));
      setReplyTo(null); setReplyContent('');
      toast.success('Reply posted!');
    } catch { toast.error('Failed to post reply'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (e, commentId, isReply, parentId) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    try {
      const res = await API.put(`/comments/${commentId}`, { content: editContent });
      if (isReply) {
        setComments(prev => prev.map(c => c._id === parentId
          ? { ...c, replies: c.replies.map(r => r._id === commentId ? res.data.comment : r) } : c));
      } else {
        setComments(prev => prev.map(c => c._id === commentId ? { ...c, ...res.data.comment } : c));
      }
      setEditingId(null);
      toast.success('Comment updated');
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (commentId, isReply, parentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await API.delete(`/comments/${commentId}`);
      if (isReply) {
        setComments(prev => prev.map(c => c._id === parentId
          ? { ...c, replies: c.replies.filter(r => r._id !== commentId) } : c));
      } else {
        setComments(prev => prev.filter(c => c._id !== commentId));
      }
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const CommentItem = ({ comment, isReply = false, parentId = null }) => {
    const isOwner = user && user._id === comment.author?._id;
    const timeAgo = formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true });
    const isEditing = editingId === comment._id;
    return (
      <div className={`comment-item ${isReply ? 'comment-reply' : ''}`}>
        <div className="avatar">{comment.author?.avatar
          ? <img src={comment.author.avatar} alt="" style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
          : comment.author?.username?.[0]?.toUpperCase() || '?'}</div>
        <div className="comment-body">
          <div className="comment-header">
            <span className="comment-author">{comment.author?.username || 'Unknown'}</span>
            <span className="comment-time">{timeAgo}</span>
          </div>
          {isEditing ? (
            <form onSubmit={(e) => handleEdit(e, comment._id, isReply, parentId)} className="comment-edit-form">
              <textarea className="form-control" value={editContent} onChange={e => setEditContent(e.target.value)} rows={3} autoFocus />
              <div className="comment-form-actions">
                <button type="submit" className="btn btn-primary btn-sm">Save</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <p className="comment-content">{comment.content}</p>
          )}
          <div className="comment-actions">
            {user && !isReply && (
              <button className="comment-action-btn" onClick={() => { setReplyTo(replyTo === comment._id ? null : comment._id); setReplyContent(''); }}>↩ Reply</button>
            )}
            {isOwner && !isEditing && (
              <>
                <button className="comment-action-btn" onClick={() => { setEditingId(comment._id); setEditContent(comment.content); }}>Edit</button>
                <button className="comment-action-btn danger" onClick={() => handleDelete(comment._id, isReply, parentId)}>Delete</button>
              </>
            )}
          </div>
          {replyTo === comment._id && (
            <form onSubmit={(e) => handleReply(e, comment._id)} className="reply-form">
              <textarea className="form-control" placeholder={`Reply to ${comment.author?.username}...`} value={replyContent} onChange={e => setReplyContent(e.target.value)} rows={2} autoFocus />
              <div className="comment-form-actions">
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>{submitting ? 'Posting...' : 'Post Reply'}</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReplyTo(null)}>Cancel</button>
              </div>
            </form>
          )}
          {comment.replies?.length > 0 && (
            <div className="comment-replies">
              {comment.replies.map(reply => <CommentItem key={reply._id} comment={reply} isReply parentId={comment._id} />)}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="comment-section">
      <h3 className="comments-title">💬 {comments.length} Comment{comments.length !== 1 ? 's' : ''}</h3>
      {user ? (
        <form onSubmit={handleSubmit} className="new-comment-form">
          <div className="comment-input-row">
            <div className="avatar">{user.username[0].toUpperCase()}</div>
            <textarea className="form-control" placeholder="Share your thoughts..." value={newComment} onChange={e => setNewComment(e.target.value)} rows={3} />
          </div>
          <div className="comment-form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting || !newComment.trim()}>
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="comment-auth-prompt">
          <a href="/login" className="btn btn-primary">Sign in to comment</a>
        </div>
      )}
      <div className="comments-list">
        {loading ? (
          <div style={{textAlign:'center',padding:'40px',color:'var(--text-muted)'}}>Loading comments...</div>
        ) : comments.length === 0 ? (
          <div className="empty-state" style={{padding:'48px 0'}}>
            <p style={{fontSize:'32px',marginBottom:'8px'}}>💭</p>
            <h3>No comments yet</h3>
            <p>Be the first to share your thoughts!</p>
          </div>
        ) : (
          comments.map(c => <CommentItem key={c._id} comment={c} />)
        )}
      </div>
    </div>
  );
}