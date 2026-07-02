import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import './Profile.css';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ username: user?.username || '', bio: user?.bio || '', avatar: user?.avatar || '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setSaving(true);
    try { await updateProfile(form); setSuccess('Profile updated!'); toast.success('Profile saved!'); }
    catch (err) { setError(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="page-narrow">
      <h1 style={{marginBottom:'32px', fontSize:'32px'}}>Your Profile</h1>
      <div className="profile-card">
        <div className="profile-preview">
          <div className="avatar" style={{width:'80px',height:'80px',fontSize:'28px',flexShrink:0}}>
            {form.avatar ? <img src={form.avatar} alt="" style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} /> : form.username?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div style={{fontSize:'20px',fontWeight:700}}>{form.username}</div>
            <div style={{fontSize:'14px',color:'var(--text-muted)'}}>Member since {user?.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy') : '—'}</div>
            {form.bio && <p style={{fontSize:'14px',color:'var(--text-secondary)',marginTop:'6px'}}>{form.bio}</p>}
          </div>
        </div>
        <hr className="divider" />
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" className="form-control" value={form.username} onChange={e => setForm(f => ({...f, username: e.target.value}))} minLength={3} maxLength={30} />
          </div>
          <div className="form-group">
            <label>Email <span style={{color:'var(--text-muted)',fontWeight:400,textTransform:'none',fontSize:'12px'}}>(cannot be changed)</span></label>
            <input type="email" className="form-control" value={user?.email} disabled style={{opacity:0.5}} />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea className="form-control" value={form.bio} onChange={e => setForm(f => ({...f, bio: e.target.value}))} rows={4} maxLength={200} placeholder="Tell others about yourself..." />
            <div style={{textAlign:'right',fontSize:'12px',color:'var(--text-muted)',marginTop:'4px'}}>{form.bio.length}/200</div>
          </div>
          <div className="form-group">
            <label>Avatar URL</label>
            <input type="url" className="form-control" value={form.avatar} onChange={e => setForm(f => ({...f, avatar: e.target.value}))} placeholder="https://..." />
          </div>
          <div style={{display:'flex',justifyContent:'flex-end',marginTop:'16px'}}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? 'Saving...' : '💾 Save Profile'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}