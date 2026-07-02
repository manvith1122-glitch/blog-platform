import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import toast from 'react-hot-toast';
import './PostDetail.css';

const API = axios.create({ baseURL: '/api' });

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, API: authAPI } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    API.get(`/posts/${id}`, { headers })
      .then(res => {
        setPost(res.data.post);
        setLikeCount(res.data.post.likes?.length || 0);
        if (user) setLiked(res.data.post.likes?.includes(user._id));
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleLike = async () => {
    if (!user) { toast.error('Sign in to like posts'); return; }
    try {
      const res = await authAPI.post(`/posts/${id}/like`);
      setLiked(res.data.liked); setLikeCount(res.data.likesCount);
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await authAPI.delete(`/posts/${id}`);
      toast.success('Post deleted'); navigate('/');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!post) return null;

  const isAuthor = user && user._id === post.author?._id;

  return (
    <div className="page-narrow">
      <Link to="/" className="back-link">← Back to posts</Link>
      {post.tags?.length > 0 && (
        <div style={{marginBottom:'16px'}}>{post.tags.map(tag => <span key={tag} className="tag" style={{marginRight:'6px'}}>{tag}</span>)}</div>
      )}
      <h1 className="post-title">{post.title}</h1>
      <div className="post-meta">
        <div className="post-author-info">
          <div className="avatar avatar-lg">
            {post.author?.avatar
              ? <img src={post.author.avatar} alt="" style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
              : post.author?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={{fontSize:'16px',fontWeight:600}}>{post.author?.username}</div>
            <div style={{fontSize:'13px',color:'var(--text-muted)'}}>{format(new Date(post.createdAt), 'MMMM d, yyyy')} · {post.views} views</div>
          </div>
        </div>
        {isAuthor && (
          <div className="post-author-actions">
            <Link to={`/edit/${post._id}`} className="btn btn-secondary btn-sm">✏️ Edit</Link>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
          </div>
        )}
      </div>
      {post.coverImage && <div className="post-cover"><img src={post.coverImage} alt={post.title} /></div>}
      <div className="post-content">
        {post.content.split('\n').map((para, i) => para.trim() ? <p key={i}>{para}</p> : <br key={i} />)}
      </div>
      <div className="post-reactions">
        <button className={`like-btn ${liked ? 'liked' : ''}`} onClick={handleLike}>
          <span className="like-icon">{liked ? '♥' : '♡'}</span>
          <span>{likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
        </button>
        <span style={{fontSize:'14px',color:'var(--text-muted)'}}>👁 {post.views} views</span>
      </div>
      <hr className="divider" />
      <CommentSection postId={id} />
    </div>
  );
}