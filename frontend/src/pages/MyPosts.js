import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './MyPosts.css';

export default function MyPosts() {
  const { API } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/posts/my').then(res => setPosts(res.data.posts)).catch(() => toast.error('Failed')).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try { await API.delete(`/posts/${postId}`); setPosts(p => p.filter(x => x._id !== postId)); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="my-posts-header">
        <h1>My Posts</h1>
        <Link to="/create" className="btn btn-primary">+ New Post</Link>
      </div>
      {posts.length === 0 ? (
        <div className="empty-state">
          <p style={{fontSize:'48px'}}>✍️</p>
          <h3>No posts yet</h3>
          <p>Share your ideas with the world.</p>
          <Link to="/create" className="btn btn-primary">Write your first post</Link>
        </div>
      ) : (
        <div className="my-posts-list">
          {posts.map(post => (
            <div key={post._id} className="my-post-row">
              <div className="my-post-info">
                <div className="my-post-status-badge">
                  <span className={`status-dot ${post.status}`} />{post.status}
                </div>
                <h3 className="my-post-title"><Link to={`/post/${post._id}`}>{post.title}</Link></h3>
                <div className="my-post-meta">
                  <span>📅 {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                  <span>👁 {post.views} views</span>
                  <span>♥ {post.likes?.length || 0} likes</span>
                  {post.tags?.length > 0 && <span>🏷 {post.tags.slice(0, 3).join(', ')}</span>}
                </div>
              </div>
              <div className="my-post-actions">
                <Link to={`/post/${post._id}`} className="btn btn-secondary btn-sm">View</Link>
                <Link to={`/edit/${post._id}`} className="btn btn-secondary btn-sm">Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(post._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}