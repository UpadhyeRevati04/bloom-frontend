import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PostCard from '../components/PostCard';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Profile() {
  const { username }          = useParams();
  const { user: me, updateUser } = useAuth();
  const navigate              = useNavigate();

  const [posts,   setPosts]   = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [bio,     setBio]     = useState('');
  const [saving,  setSaving]  = useState(false);
  const [tab,     setTab]     = useState('posts'); // 'posts' | 'bookmarks'
  const [bookmarks, setBookmarks] = useState([]);
  const [loadingBm, setLoadingBm] = useState(false);

  const isMe = me?.username === username;

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await API.get('/posts', { params: { author: username, limit: 100 } });
        setPosts(res.data.posts);

        if (res.data.posts.length > 0) {
          const p = res.data.posts[0];
          setProfile({ username: p.author_name, avatar_bg: p.author_bg, bio: p.author_bio });
          setBio(p.author_bio || '');
        } else if (isMe && me) {
          setProfile(me);
          setBio(me.bio || '');
        } else {
          setProfile({ username, avatar_bg: '#2d7d52', bio: '' });
        }
      } catch { toast.error('Failed to load profile'); }
      finally { setLoading(false); }
    })();
  }, [username, isMe, me]);

  const loadBookmarks = async () => {
    if (!isMe) return;
    setLoadingBm(true);
    try {
      const res = await API.get('/posts/user/bookmarks');
      setBookmarks(res.data);
    } catch { toast.error('Failed to load bookmarks'); }
    finally { setLoadingBm(false); }
  };

  useEffect(() => {
    if (tab === 'bookmarks' && isMe) loadBookmarks();
  }, [tab]);

  const saveBio = async () => {
    setSaving(true);
    try {
      const res = await API.put('/auth/profile', { bio });
      setProfile(p => ({ ...p, bio: res.data.bio }));
      updateUser({ bio: res.data.bio });
      setEditing(false);
      toast.success('Profile updated! ✨');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const totalViews  = posts.reduce((s, p) => s + (p.views || 0), 0);
  const totalLikes  = posts.reduce((s, p) => s + (p.like_count || 0), 0);
  const joinDate    = me && isMe ? format(new Date(me.created_at || Date.now()), 'MMMM yyyy') : null;

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner spinner-dark" style={{ width: 32, height: 32 }} />
    </div>
  );

  return (
    <div className="container section">
      {/* Profile Hero */}
      <div className="profile-hero">
        <div className="avatar avatar-xl" style={{ background: profile?.avatar_bg || '#2d7d52', flexShrink: 0 }}>
          {username[0].toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div className="profile-info">
            <h1>@{username}</h1>
            {editing ? (
              <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  className="form-input"
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Tell people what you write about…"
                  maxLength={200}
                  style={{ flex: 1, minWidth: 200 }}
                  autoFocus
                />
                <button className="btn btn-primary btn-sm" onClick={saveBio} disabled={saving}>
                  {saving ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Save'}
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => { setBio(profile?.bio || ''); setEditing(false); }}>
                  Cancel
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
                <p style={{ color: 'var(--text2)', fontSize: '0.95rem' }}>
                  {profile?.bio || (isMe ? 'Add a bio to introduce yourself.' : 'No bio yet.')}
                </p>
                {isMe && (
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
                    <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Edit
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="profile-stats">
            <div className="profile-stat">
              <strong>{posts.length}</strong>
              <span>Stories</span>
            </div>
            <div className="profile-stat">
              <strong>{totalViews.toLocaleString()}</strong>
              <span>Total Views</span>
            </div>
            <div className="profile-stat">
              <strong>{totalLikes}</strong>
              <span>Likes Received</span>
            </div>
            {joinDate && (
              <div className="profile-stat">
                <strong>{joinDate}</strong>
                <span>Member Since</span>
              </div>
            )}
          </div>
        </div>

        {isMe && (
          <div style={{ display: 'flex', gap: 10, flexShrink: 0, alignSelf: 'flex-start' }}>
            <Link to="/create" className="btn btn-primary btn-sm">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Story
            </Link>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '2px solid var(--border)', marginBottom: 28 }}>
        {[
          { key: 'posts', label: `Stories (${posts.length})` },
          ...(isMe ? [{ key: 'bookmarks', label: 'Saved' }] : [])
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '10px 20px', font: 'inherit', fontWeight: 600,
              fontSize: '0.9rem',
              color: tab === t.key ? 'var(--brand)' : 'var(--text3)',
              borderBottom: tab === t.key ? '2px solid var(--brand)' : '2px solid transparent',
              marginBottom: -2,
              transition: 'color 0.2s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Posts Tab */}
      {tab === 'posts' && (
        posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✍️</div>
            <h3>{isMe ? "You haven't published yet" : 'No stories published'}</h3>
            <p>{isMe ? 'Your first story is just a click away.' : `${username} hasn't written anything yet.`}</p>
            {isMe && (
              <Link to="/create" className="btn btn-primary" style={{ marginTop: 20 }}>
                Write Your First Story
              </Link>
            )}
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map((p, i) => <PostCard key={p.id} post={p} delay={i * 0.06} />)}
          </div>
        )
      )}

      {/* Bookmarks Tab */}
      {tab === 'bookmarks' && isMe && (
        loadingBm ? (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <div className="spinner spinner-dark" style={{ width: 28, height: 28, margin: '0 auto' }} />
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔖</div>
            <h3>No saved stories</h3>
            <p>Bookmark stories to find them here later.</p>
            <Link to="/" className="btn btn-outline" style={{ marginTop: 20 }}>Browse Stories</Link>
          </div>
        ) : (
          <div className="posts-grid">
            {bookmarks.map((p, i) => <PostCard key={p.id} post={p} delay={i * 0.06} />)}
          </div>
        )
      )}
    </div>
  );
}
