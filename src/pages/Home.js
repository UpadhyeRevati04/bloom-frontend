import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const SKELETONS = 6;

export default function Home() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const q   = params.get('q')   || '';
  const tag = params.get('tag') || '';

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get('/posts', { params: { q: q || undefined, tag: tag || undefined, limit: 12 } });
      setPosts(res.data.posts);
      setTotal(res.data.total);
    } catch { setPosts([]); }
    finally { setLoading(false); }
  }, [q, tag]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const clearFilter = () => setParams({});

  const isFiltered = q || tag;

  return (
    <div>
      {/* ── Hero ── */}
      {!isFiltered && (
        <div className="hero">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
          <div className="hero-blob hero-blob-3" />
          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div className="hero-pill">
              <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>
              A place to read, write & grow
            </div>
            <h1 className="hero-title">
              Where great ideas<br /><em>come to bloom</em>
            </h1>
            <p className="hero-sub">
              Thoughtful writing from curious minds. Discover stories on design, technology, creativity, and the human experience.
            </p>
            {!user ? (
              <div className="hero-cta">
                <div className="hero-cta-btns">
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Start Writing Free
                    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  </Link>
                  <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
                </div>
                <p style={{ marginTop: 14, fontSize: '0.8rem', color: 'var(--text3)' }}>
                  Demo: <strong>alice@bloom.com</strong> · <strong>demo1234</strong>
                </p>
              </div>
            ) : (
              <div className="hero-cta">
                <Link to="/create" className="btn btn-primary btn-lg">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Write a Story
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Posts ── */}
      <div className="container section">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              {tag ? `#${tag}` : q ? `"${q}"` : 'Latest Stories'}
            </h2>
            <p className="section-subtitle">{total} {total === 1 ? 'story' : 'stories'} published</p>
          </div>
          {isFiltered && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilter}>
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              Clear filter
            </button>
          )}
        </div>

        {loading ? (
          <div className="posts-grid">
            {[...Array(SKELETONS)].map((_, i) => (
              <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="skeleton" style={{ height: 148 }} />
                <div style={{ padding: 22 }}>
                  <div className="skeleton" style={{ height: 12, width: '60%', marginBottom: 14 }} />
                  <div className="skeleton" style={{ height: 20, marginBottom: 10 }} />
                  <div className="skeleton" style={{ height: 14, width: '80%', marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 14, width: '65%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🌱</div>
            <h3>{isFiltered ? 'No stories found' : 'Nothing published yet'}</h3>
            <p style={{ marginBottom: 20 }}>{isFiltered ? 'Try a different search.' : 'Be the first to share something!'}</p>
            {!isFiltered && user && <Link to="/create" className="btn btn-primary">Write the First Story</Link>}
            {isFiltered && <button className="btn btn-outline" onClick={clearFilter}>Browse all stories</button>}
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map((post, i) => <PostCard key={post.id} post={post} delay={i * 0.07} />)}
          </div>
        )}
      </div>
    </div>
  );
}
