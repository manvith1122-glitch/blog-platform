import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './PostForm.css';

export default function CreatePost() {
  const { API } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', tags: '', coverImage: '', status: 'published', excerpt: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      const res = await API.post('/posts', payload);
      toast.success('Post published! 🎉');
      navigate(`/post/${res.data.post._id}`);
    } catch (err) { setError(err.response?.data?.message || 'Failed to create post'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-narrow">
      <div className="post-form-header">
        <h1>Write a New Post</h1>
        <div className="form-tabs">
          <button className={`form-tab ${!preview ? 'active' : ''}`} onClick={() => setPreview(false)}>✏️ Write</button>
          <button className={`form-tab ${preview ? 'active' : ''}`} onClick={() => setPreview(true)}>👁 Preview</button>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {preview ? (
        <div className="post-preview">
          {form.coverImage && <img src={form.coverImage} alt="Cover" className="preview-cover" />}
          <h2 className="preview-title">{form.title || 'Untitled Post'}</h2>
          <div className="preview-content">
            {form.content ? form.content.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />) : <p style={{color:'var(--text-muted)'}}>No content yet...</p>}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="post-form">
          <div className="form-group">
            <label>Title *</label>
            <input type="text" name="title" className="form-control post-title-input" placeholder="Give your post a compelling title..." value={form.title} onChange={handleChange} required minLength={3} maxLength={150} />
            <div className="char-count">{form.title.length}/150</div>
          </div>
          <div className="form-group">
            <label>Content *</label>
            <textarea name="content" className="form-control post-content-input" placeholder="Tell your story..." value={form.content} onChange={handleChange} required rows={16} />
          </div>
          <div className="form-group">
            <label>Excerpt <span className="optional-label">(auto-generated if empty)</span></label>
            <textarea name="excerpt" className="form-control" placeholder="Short summary shown on card..." value={form.excerpt} onChange={handleChange} rows={2} maxLength={300} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Tags <span className="optional-label">(comma separated)</span></label>
              <input type="text" name="tags" className="form-control" placeholder="tech, design, tutorial" value={form.tags} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select name="status" className="form-control" value={form.status} onChange={handleChange}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Cover Image URL <span className="optional-label">(optional)</span></label>
            <input type="url" name="coverImage" className="form-control" placeholder="https://..." value={form.coverImage} onChange={handleChange} />
            {form.coverImage && <img src={form.coverImage} alt="Preview" className="cover-preview" />}
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Publishing...' : form.status === 'draft' ? '💾 Save Draft' : '🚀 Publish Post'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}