import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { formatDistanceToNow, format } from 'date-fns';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function PostDetail() {
  const { slug } = useParams();
  const navigate  = useNavigate();
  const { user }  = useAuth();

  const [post,     setPost]     = useState(null);
  const [comments, setComments] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [comment,  setComment]  = useState('');
  const [posting,  setPosting]  = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await API.get(`/posts/${slug}`);
        setPost(res.data);
        const cRes = await API.get(`/posts/${res.data.id}/comments`);
        setComments(cRes.data);
      } catch (err) {
        if (err.response?.status === 404) { toast.error('Post not found'); navigate('/'); }
        else toast.error('Failed to load post');
      } finally { setLoading(false); }
    })();
  }, [slug, navigate]);

  const handleLike = async () => {
    if (!user) { toast.error('Sign in to like posts'); return; }
    try {
      const res = await API.post(`/posts/${post.id}/like`);
      setPost(p => ({ ...p, liked: res.data.liked, like_count: res.data.like_count }));
    } catch { toast.error('Failed to update like'); }
  };

  const handleBookmark = async () => {
    if (!user) { toast.error('Sign in to bookmark posts'); return; }
    try {
      const res = await API.post(`/posts/${post.id}/bookmark`);
      setPost(p => ({ ...p, bookmarked: res.data.bookmarked }));
      toast.success(res.data.bookmarked ? 'Bookmarked! 🔖' : 'Bookmark removed');
    } catch { toast.error('Failed to update bookmark'); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPosting(true);
    try {
      const res = await API.post(`/posts/${post.id}/comments`, { content: comment.trim() });
      setComments(c => [...c, res.data]);
      setPost(p => ({ ...p, comment_count: (p.comment_count || 0) + 1 }));
      setComment('');
      toast.success('Comment posted! 💬');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post comment');
    } finally { setPosting(false); }
  };

  const handleDeleteComment = async (id) => {
    try {
      await API.delete(`/posts/${post.id}/comments/${id}`);
      setComments(c => c.filter(x => x.id !== id));
      setPost(p => ({ ...p, comment_count: Math.max(0, (p.comment_count || 1) - 1) }));
      toast.success('Comment deleted');
    } catch { toast.error('Could not delete comment'); }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this story permanently?')) return;
    setDeleting(true);
    try {
      await API.delete(`/posts/${post.id}`);
      toast.success('Story deleted');
      navigate('/');
    } catch { toast.error('Failed to delete'); setDeleting(false); }
  };

  const ago = d => { try { return formatDistanceToNow(new Date(d), { addSuffix: true }); } catch { return ''; } };
  const fmt = d => { try { return format(new Date(d), 'MMMM d, yyyy'); } catch { return ''; } };

  if (loading) return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner spinner-dark" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
        <p style={{ color: 'var(--text3)', fontSize: '0.875rem' }}>Loading story…</p>
      </div>
    </div>
  );
  if (!post) return null;

  const isAuthor = user?.id === post.author_id;
  const tags = Array.isArray(post.tags) ? post.tags : [];

  return (
    <div className="container-sm post-detail">
      {/* Thumbnail */}
      <div className="post-detail-thumb" style={{ background: `linear-gradient(135deg, ${post.cover_color}80, ${post.cover_color}30)` }}>
        <div className="post-card-thumb-pattern" />
        <span className="post-detail-thumb-emoji">{post.cover_emoji || '📝'}</span>
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="tags-row" style={{ animation: 'fade-up 0.4s ease 0.1s both', opacity: 0 }}>
          {tags.map(t => <span key={t} className="tag">{t}</span>)}
        </div>
      )}

      {/* Title */}
      <h1 className="post-detail-title">{post.title}</h1>

      {/* Meta */}
      <div className="post-detail-meta">
        <Link to={`/profile/${post.author_name}`} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div className="avatar avatar-md" style={{ background: post.author_bg }}>{post.author_name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{post.author_name}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>{fmt(post.created_at)}</div>
          </div>
        </Link>
        <span className="meta-sep">·</span>
        <span style={{ fontSize: '0.85rem', color: 'var(--text3)' }}>{post.read_time} min read</span>
        <span className="meta-sep">·</span>
        <span style={{ fontSize: '0.85rem', color: 'var(--text3)' }}>
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ verticalAlign: 'middle', marginRight: 4 }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          {post.views} views
        </span>
        {isAuthor && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <Link to={`/edit/${post.id}`} className="btn btn-outline btn-sm">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </Link>
            <button onClick={handleDeletePost} className="btn btn-danger btn-sm" disabled={deleting}>
              {deleting ? <span className="spinner" style={{ width: 13, height: 13 }} /> : (
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
              )}
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Divider */}
      <div style={{ borderTop: '1px solid var(--border)', marginBottom: 36 }} />

      {/* Content */}
      <div className="post-content">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      {/* Actions bar */}
      <div className="post-actions">
        <button className={`action-btn ${post.liked ? 'liked' : ''}`} onClick={handleLike}>
          <svg width="16" height="16" fill={post.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          {post.like_count} {post.like_count === 1 ? 'Like' : 'Likes'}
        </button>

        <button className={`action-btn ${post.bookmarked ? 'active' : ''}`} onClick={handleBookmark}>
          <svg width="16" height="16" fill={post.bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          {post.bookmarked ? 'Saved' : 'Save'}
        </button>

        <button className="action-btn" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Link copied!'); }}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          Share
        </button>

        <span style={{ marginLeft: 'auto', fontSize: '0.82rem', color: 'var(--text3)' }}>
          {post.comment_count} {post.comment_count === 1 ? 'comment' : 'comments'}
        </span>
      </div>

      {/* Author card */}
      <div className="author-card">
        <div className="avatar avatar-lg" style={{ background: post.author_bg }}>{post.author_name?.[0]?.toUpperCase()}</div>
        <div className="author-card-info">
          <div className="author-card-label">Written by</div>
          <h4><Link to={`/profile/${post.author_name}`}>{post.author_name}</Link></h4>
          {post.author_bio && <p>{post.author_bio}</p>}
        </div>
      </div>

      {/* Comments */}
      <div className="comments-section">
        <div className="comments-header">
          Discussion <span style={{ color: 'var(--text3)', fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: '1.2rem' }}>({comments.length})</span>
        </div>

        {user ? (
          <form onSubmit={handleComment} className="comment-form">
            <div className="comment-form-user" style={{ marginBottom: 12 }}>
              <div className="avatar avatar-sm" style={{ background: user.avatar_bg }}>{user.username[0].toUpperCase()}</div>
              <span>{user.username}</span>
            </div>
            <textarea
              className="comment-textarea"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share your thoughts…"
              maxLength={1000}
            />
            <div className="comment-form-footer">
              <span style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>{comment.length}/1000</span>
              <button type="submit" className="btn btn-primary btn-sm" disabled={posting || !comment.trim()}>
                {posting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Post Comment'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-lg)', padding: '28px', textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 10 }}>💬</div>
            <p style={{ color: 'var(--text2)', marginBottom: 16 }}>Join the conversation</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-outline btn-sm">Create Account</Link>
            </div>
          </div>
        )}

        <div className="comment-list">
          {comments.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="empty-state-icon">💭</div>
              <h3>No comments yet</h3>
              <p>Be the first to share your thoughts!</p>
            </div>
          ) : comments.map(c => (
            <div key={c.id} className="comment-card">
              <div className="comment-header">
                <div className="avatar avatar-sm" style={{ background: c.author_bg }}>{c.author_name?.[0]?.toUpperCase()}</div>
                <span className="comment-author">{c.author_name}</span>
                <span className="comment-time">{ago(c.created_at)}</span>
              </div>
              <p className="comment-body">{c.content}</p>
              {user?.username === c.author_name && (
                <button className="comment-delete" onClick={() => handleDeleteComment(c.id)} title="Delete">
                  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
