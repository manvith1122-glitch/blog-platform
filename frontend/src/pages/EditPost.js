import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './PostForm.css';

export default function EditPost() {
  const { id } = useParams();
  const { API, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', tags: '', coverImage: '', status: 'published', excerpt: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get(`/posts/${id}`)
      .then(res => {
        const p = res.data.post;
        if (p.author._id !== user?._id) { navigate('/'); return; }
        setForm({ title: p.title, content: p.content, tags: p.tags?.join(', ') || '', coverImage: p.coverImage || '', status: p.status, excerpt: p.excerpt || '' });
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSaving(true);
    try {
      const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      await API.put(`/posts/${id}`, payload);
      toast.success('Post updated!'); navigate(`/post/${id}`);
    } catch (err) { setError(err.response?.data?.message || 'Failed to update'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="page-narrow">
      <div className="post-form-header"><h1>Edit Post</h1></div>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="post-form">
        <div className="form-group">
          <label>Title *</label>
          <input type="text" name="title" className="form-control post-title-input" value={form.title} onChange={handleChange} required minLength={3} maxLength={150} />
          <div className="char-count">{form.title.length}/150</div>
        </div>
        <div className="form-group">
          <label>Content *</label>
          <textarea name="content" className="form-control post-content-input" value={form.content} onChange={handleChange} required rows={16} />
        </div>
        <div className="form-group">
          <label>Excerpt <span className="optional-label">(optional)</span></label>
          <textarea name="excerpt" className="form-control" value={form.excerpt} onChange={handleChange} rows={2} maxLength={300} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Tags <span className="optional-label">(comma separated)</span></label>
            <input type="text" name="tags" className="form-control" value={form.tags} onChange={handleChange} />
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
          <input type="url" name="coverImage" className="form-control" value={form.coverImage} onChange={handleChange} />
          {form.coverImage && <img src={form.coverImage} alt="Preview" className="cover-preview" />}
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(`/post/${id}`)}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? 'Saving...' : '✅ Save Changes'}</button>
        </div>
      </form>
    </div>
  );
}