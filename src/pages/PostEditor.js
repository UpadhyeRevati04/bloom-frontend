import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const COLORS  = ['#fbc2eb','#a1c4fd','#d4fc79','#ffecd2','#c2ffd8','#96fbc4','#f093fb','#89f7fe','#fda085','#667eea'];
const EMOJIS  = ['📝','💡','🚀','🎨','🌿','⚡','🤖','🔬','💻','🎵','🌍','📊','✨','🔥','🌸'];
const TAG_SUGGESTIONS = ['Design','Technology','Career','Writing','Productivity','Science','Health','Finance','Travel','Culture'];

export default function PostEditor() {
  const { id }    = useParams();
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const contentRef = useRef();

  const [form, setForm] = useState({
    title: '', excerpt: '', content: '',
    cover_color: COLORS[0], cover_emoji: EMOJIS[0], tags: []
  });
  const [loading,   setLoading]  = useState(false);
  const [fetching,  setFetching] = useState(!!id);
  const [preview,   setPreview]  = useState(false);
  const [tagInput,  setTagInput] = useState('');

  useEffect(() => { if (!user) navigate('/login'); }, [user, navigate]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setFetching(true);
      try {
        const res = await API.get('/posts', { params: { limit: 200 } });
        const found = res.data.posts.find(p => String(p.id) === String(id));
        if (!found) { toast.error('Post not found'); navigate('/'); return; }
        if (found.author_id !== user?.id) { toast.error('Not authorized'); navigate('/'); return; }
        const full = await API.get(`/posts/${found.slug}`);
        const p = full.data;
        setForm({
          title: p.title, excerpt: p.excerpt, content: p.content,
          cover_color: p.cover_color, cover_emoji: p.cover_emoji || '📝',
          tags: Array.isArray(p.tags) ? p.tags : []
        });
      } catch { toast.error('Failed to load post'); navigate('/'); }
      finally { setFetching(false); }
    })();
  }, [id, user, navigate]);

  const set = k => v => setForm(f => ({ ...f, [k]: v }));
  const setField = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const addTag = (t) => {
    const tag = t.trim();
    if (!tag || form.tags.includes(tag) || form.tags.length >= 5) return;
    setForm(f => ({ ...f, tags: [...f.tags, tag] }));
    setTagInput('');
  };
  const removeTag = (t) => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }));

  const insertMd = (before, after = '') => {
    const el = contentRef.current;
    if (!el) return;
    const start = el.selectionStart, end = el.selectionEnd;
    const sel = el.value.substring(start, end);
    const text = el.value.substring(0, start) + before + sel + after + el.value.substring(end);
    setForm(f => ({ ...f, content: text }));
    setTimeout(() => { el.focus(); el.setSelectionRange(start + before.length, end + before.length); }, 0);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (!form.excerpt.trim()) { toast.error('Excerpt is required'); return; }
    if (!form.content.trim()) { toast.error('Content is required'); return; }
    setLoading(true);
    try {
      const payload = { ...form, tags: form.tags };
      let res;
      if (id) {
        res = await API.put(`/posts/${id}`, payload);
        toast.success('Story updated! ✨');
      } else {
        res = await API.post('/posts', payload);
        toast.success('Story published! 🌸');
      }
      navigate(`/post/${res.data.slug}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save post');
    } finally { setLoading(false); }
  };

  if (fetching) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner spinner-dark" style={{ width: 32, height: 32 }} />
    </div>
  );

  return (
    <div className="container-sm editor-page">
      <div className="editor-header">
        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
            {id ? 'Editing story' : 'New story'}
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
            {id ? 'Update Your Story' : 'Tell Your Story'}
          </h1>
        </div>
        <div className="editor-actions">
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setPreview(p => !p)}>
            {preview ? '✏️ Edit' : '👁 Preview'}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </div>

      <form onSubmit={submit}>
        {/* Cover preview */}
        <div style={{
          height: 160, borderRadius: 'var(--radius-lg)', marginBottom: 28,
          background: `linear-gradient(135deg, ${form.cover_color}90, ${form.cover_color}30)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', overflow: 'hidden', transition: 'background 0.4s'
        }}>
          <div className="post-card-thumb-pattern" />
          <span style={{ fontSize: '4rem', position: 'relative', zIndex: 1, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.15))' }}>
            {form.cover_emoji}
          </span>
        </div>

        {/* Color + Emoji */}
        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '20px', marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <div className="editor-label">Cover Color</div>
              <div className="color-palette">
                {COLORS.map(c => (
                  <div key={c} className={`color-chip ${form.cover_color === c ? 'selected' : ''}`}
                    style={{ background: c }} onClick={() => set('cover_color')(c)} />
                ))}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div className="editor-label">Cover Emoji</div>
              <div className="emoji-picker">
                {EMOJIS.map(em => (
                  <div key={em} className={`emoji-chip ${form.cover_emoji === em ? 'selected' : ''}`}
                    onClick={() => set('cover_emoji')(em)}>{em}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="form-group">
          <label className="form-label">Title *</label>
          <input className="form-input editor-title-field" value={form.title} onChange={setField('title')}
            placeholder="Give your story a compelling title…" required />
        </div>

        {/* Excerpt */}
        <div className="form-group">
          <label className="form-label">
            Excerpt * <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400, color: 'var(--text3)' }}>— shown on cards</span>
          </label>
          <textarea className="form-input form-textarea" value={form.excerpt} onChange={setField('excerpt')}
            placeholder="A short hook that makes people want to read more…" maxLength={400} required style={{ minHeight: 80 }} />
          <div style={{ fontSize: '0.75rem', color: 'var(--text3)', textAlign: 'right', marginTop: 4 }}>
            {form.excerpt.length}/400
          </div>
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label">Tags <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400, color: 'var(--text3)' }}>(up to 5)</span></label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {form.tags.map(t => (
              <span key={t} className="tag" style={{ cursor: 'default' }}>
                {t}
                <button type="button" onClick={() => removeTag(t)} style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4, color: 'inherit', padding: 0, fontSize: '0.9em' }}>×</button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <input className="form-input" value={tagInput} onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput); } }}
              placeholder="Type a tag and press Enter…" style={{ flex: 1, minWidth: 160 }} disabled={form.tags.length >= 5} />
            {TAG_SUGGESTIONS.filter(t => !form.tags.includes(t)).slice(0, 6).map(t => (
              <button key={t} type="button" className="tag tag-plain" onClick={() => addTag(t)} style={{ cursor: 'pointer' }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="form-group">
          <label className="form-label">
            Content * <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400, color: 'var(--text3)' }}>— Markdown supported</span>
          </label>
          <div className="md-toolbar">
            {[['**Bold**','**','**'],['*Italic*','*','*'],['`Code`','`','`'],['## Heading','## ',''],['> Quote','> ',''],['- List','- ','']].map(([label,b,a]) => (
              <button key={label} type="button" className="md-btn" onClick={() => insertMd(b, a)}>{label}</button>
            ))}
          </div>
          {preview ? (
            <div className="post-content" style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: 24, minHeight: 400, marginTop: 8 }}>
              {form.content ? <ReactMarkdown>{form.content}</ReactMarkdown> : <p style={{ color: 'var(--text3)', fontStyle: 'italic' }}>Nothing to preview…</p>}
            </div>
          ) : (
            <textarea ref={contentRef} className="form-input form-textarea editor-content-field" value={form.content}
              onChange={setField('content')} required
              placeholder={'# Start with a great opening\n\nYour story begins here...\n\n## A compelling section\n\nMarkdown is fully supported.'}
              style={{ minHeight: 420, marginTop: 8 }}
            />
          )}
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 24, borderTop: '1px solid var(--border)', marginTop: 12 }}>
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Discard</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <span className="spinner" /> : (id ? '✅ Update Story' : '🌸 Publish Story')}
          </button>
        </div>
      </form>
    </div>
  );
}

