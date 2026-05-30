import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export default function PostCard({ post, delay = 0 }) {
  const navigate = useNavigate();
  const tags = Array.isArray(post.tags) ? post.tags : [];

  const ago = () => {
    try { return formatDistanceToNow(new Date(post.created_at), { addSuffix: true }); }
    catch { return ''; }
  };

  return (
    <div
      className="post-card"
      onClick={() => navigate(`/post/${post.slug}`)}
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Thumbnail */}
      <div className="post-card-thumb" style={{ background: `linear-gradient(135deg, ${post.cover_color}90, ${post.cover_color}40)` }}>
        <div className="post-card-thumb-pattern" />
        <span className="post-card-thumb-emoji">{post.cover_emoji || '📝'}</span>
      </div>

      <div className="post-card-body">
        {/* Meta */}
        <div className="post-card-meta">
          <div className="avatar avatar-sm" style={{ background: post.author_bg || '#2d7d52' }}>
            {post.author_name?.[0]?.toUpperCase()}
          </div>
          <span style={{ fontWeight: 600 }}>{post.author_name}</span>
          <div className="post-card-meta-dot" />
          <span>{ago()}</span>
          <div className="post-card-meta-dot" />
          <span>{post.read_time || 3} min read</span>
        </div>

        {/* Title */}
        <h3 className="post-card-title">{post.title}</h3>

        {/* Excerpt */}
        <p className="post-card-excerpt">{post.excerpt}</p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="tags-row" style={{ marginBottom: 12 }}>
            {tags.slice(0, 2).map(t => (
              <span key={t} className="tag tag-sm tag-plain" onClick={e => { e.stopPropagation(); navigate(`/?tag=${t}`); }}>{t}</span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="post-card-footer">
          <div className="post-card-author">
            <div className="avatar avatar-sm" style={{ background: post.author_bg || '#2d7d52' }}>
              {post.author_name?.[0]?.toUpperCase()}
            </div>
            <span className="post-card-author-name">{post.author_name}</span>
          </div>
          <div className="post-card-stats">
            <span className="post-stat">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              {post.like_count || 0}
            </span>
            <span className="post-stat">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              {post.comment_count || 0}
            </span>
            <span className="post-stat">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              {post.views || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
