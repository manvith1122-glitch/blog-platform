import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import './PostCard.css';

export default function PostCard({ post }) {
  const authorName = post.author?.username || 'Unknown';
  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <article className="post-card">
      {post.coverImage && (
        <div className="post-card-image"><img src={post.coverImage} alt={post.title} /></div>
      )}
      <div className="post-card-body">
        {post.tags?.length > 0 && (
          <div className="post-card-tags">{post.tags.slice(0, 3).map(tag => <span key={tag} className="tag">{tag}</span>)}</div>
        )}
        <h2 className="post-card-title"><Link to={`/post/${post._id}`}>{post.title}</Link></h2>
        <p className="post-card-excerpt">{post.excerpt}</p>
        <div className="post-card-footer">
          <div className="post-card-author">
            <div className="avatar">
              {post.author?.avatar
                ? <img src={post.author.avatar} alt={authorName} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
                : authorName[0].toUpperCase()}
            </div>
            <div>
              <div className="author-name">{authorName}</div>
              <div className="post-meta-time">{timeAgo}</div>
            </div>
          </div>
          <div className="post-card-stats">
            <span>👁 {post.views || 0}</span>
            <span>♥ {post.likes?.length || 0}</span>
          </div>
        </div>
      </div>
    </article>
  );
}