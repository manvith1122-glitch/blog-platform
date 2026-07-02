import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import PostCard from '../components/PostCard';
import './Home.css';

const API = axios.create({ baseURL: '/api' });

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.set('search', search);
      const res = await API.get(`/posts?${params}`);
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch { setPosts([]); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(1); };

  return (
    <div className="page">
      <div className="home-hero">
        <h1 className="hero-title">Ideas worth<br /><span className="hero-accent">reading.</span></h1>
        <p className="hero-sub">Explore stories, ideas, and expertise from writers on any topic.</p>
        <form onSubmit={handleSearch} className="search-form">
          <input className="search-input" type="text" placeholder="Search posts, topics, authors..." value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        {search && (
          <div className="search-active">
            Showing results for "<strong>{search}</strong>"
            <button className="clear-search" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}>✕ Clear</button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="posts-loading">{[...Array(6)].map((_, i) => <div key={i} className="post-skeleton" />)}</div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p style={{fontSize:'48px'}}>📭</p>
          <h3>{search ? 'No results found' : 'No posts yet'}</h3>
          <p>{search ? 'Try a different search term.' : 'Be the first to publish something!'}</p>
        </div>
      ) : (
        <>
          <div className="posts-count">{pagination.total} post{pagination.total !== 1 ? 's' : ''}</div>
          <div className="posts-grid">{posts.map(post => <PostCard key={post._id} post={post} />)}</div>
          {pagination.pages > 1 && (
            <div className="pagination">
              <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span className="page-info">Page {page} of {pagination.pages}</span>
              <button className="btn btn-secondary" disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}