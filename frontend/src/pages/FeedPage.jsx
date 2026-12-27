import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Flame, Image as ImageIcon, Plus, Sparkles, User, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import LikesModal from '../components/LikesModal';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { id: 'recent', label: 'Recent', sort: 'recent', filter: 'all', icon: Clock },
  { id: 'popular', label: 'Most Liked', sort: 'popular', filter: 'all', icon: Flame },
  { id: 'images', label: 'Photos', sort: 'recent', filter: 'images', icon: ImageIcon },
  { id: 'mine', label: 'My Posts', sort: 'recent', filter: 'mine', icon: User, auth: true },
];

export default function FeedPage() {
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const composerRef = useRef(null);

  const [tab, setTab] = useState('recent');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPosts: 0, totalPages: 1, hasNextPage: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [likesPost, setLikesPost] = useState(null);
  const [lightboxImg, setLightboxImg] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!isAuth && tab === 'mine') setTab('recent');
  }, [isAuth, tab]);

  const loadPosts = useCallback(
    async (page = 1, append = false) => {
      const cfg = TABS.find((t) => t.id === tab) || TABS[0];
      append ? setLoadingMore(true) : setLoading(true);
      if (!append) setError('');
      try {
        const data = await api.getPosts({
          page,
          limit: 6,
          sort: cfg.sort,
          filter: cfg.filter,
          search: debouncedSearch,
        });
        const nextPosts = Array.isArray(data?.posts) ? data.posts : [];
        const nextPagination = data?.pagination || {
          page,
          totalPosts: nextPosts.length,
          totalPages: 1,
          hasNextPage: false,
        };
        setPosts((prev) => (append ? [...prev, ...nextPosts] : nextPosts));
        setPagination(nextPagination);
      } catch (err) {
        if (!append) setPosts([]);
        setError(err.message);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [tab, debouncedSearch]
  );

  useEffect(() => {
    loadPosts(1, false);
  }, [loadPosts, isAuth]);

  const replacePost = (updated) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    if (likesPost?.id === updated.id) setLikesPost(updated);
  };

  const handleCreate = async (payload) => {
    const { post } = await api.createPost(payload);
    setPosts((prev) => [post, ...prev]);
    setPagination((p) => ({ ...p, totalPosts: p.totalPosts + 1 }));
  };

  const handleDelete = async (id) => {
    const prev = posts;
    setPosts((list) => list.filter((p) => p.id !== id));
    try {
      await api.deletePost(id);
      setPagination((p) => ({ ...p, totalPosts: Math.max(0, p.totalPosts - 1) }));
    } catch (err) {
      setPosts(prev);
      setError(err.message);
    }
  };

  const handleLike = async (id) => {
    const target = posts.find((p) => p.id === id);
    if (!target || !user) return;
    const willLike = !target.likedByMe;
    replacePost({
      ...target,
      likedByMe: willLike,
      likesCount: target.likesCount + (willLike ? 1 : -1),
      likedBy: willLike
        ? [...target.likedBy, { userId: user.id, username: user.username }]
        : target.likedBy.filter((l) => l.userId !== user.id),
    });
    try {
      const { post } = await api.toggleLike(id);
      replacePost(post);
    } catch (err) {
      replacePost(target);
      setError(err.message);
    }
  };

  const handleComment = async (id, text) => {
    const target = posts.find((p) => p.id === id);
    if (!target || !user) return;
    replacePost({
      ...target,
      commentsCount: target.commentsCount + 1,
      comments: [
        ...target.comments,
        { id: `tmp-${Date.now()}`, userId: user.id, username: user.username, avatarColor: user.avatarColor, text, createdAt: new Date().toISOString() },
      ],
    });
    try {
      const { post } = await api.addComment(id, text);
      replacePost(post);
    } catch (err) {
      replacePost(target);
      setError(err.message);
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    try {
      const { post } = await api.deleteComment(postId, commentId);
      replacePost(post);
    } catch (err) {
      setError(err.message);
    }
  };

  const selectTab = (t) => {
    if (t.auth && !isAuth) return navigate('/login');
    setTab(t.id);
  };

  return (
    <>
      <Navbar search={search} onSearch={setSearch} />

      <main className="feed-container">
        {isAuth && (
          <div className="member-strip">
            <span>Welcome back, <strong>{user.username}</strong></span>
            <span className="member-pill">
              <Sparkles size={12} /> {pagination.totalPosts} live posts
            </span>
          </div>
        )}

        <CreatePost onSubmit={handleCreate} inputRef={composerRef} />

        <div className="tabs-row">
          <div className="tabs">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`tab ${tab === t.id ? 'active' : ''}`}
                  onClick={() => selectTab(t)}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          {!loading && (
            <span className="feed-count">
              {pagination.totalPosts} {pagination.totalPosts === 1 ? 'post' : 'posts'}
            </span>
          )}
        </div>

        {error && <div className="card error-banner">{error}</div>}

        {loading ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card skeleton" aria-hidden="true">
              <div className="skeleton-row">
                <div className="skel skel-circle" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skel" style={{ width: '34%', height: 13 }} />
                  <div className="skel" style={{ width: '18%', height: 10 }} />
                </div>
              </div>
              <div className="skel" style={{ width: '90%', height: 13 }} />
              <div className="skel" style={{ width: '68%', height: 13 }} />
              {i === 0 && <div className="skel" style={{ width: '100%', height: 210, borderRadius: 12 }} />}
            </div>
          ))
        ) : posts.length === 0 ? (
          <div className="card status-box">
            <span className="empty-icon"><Sparkles size={24} /></span>
            <strong>{debouncedSearch ? 'No matching posts' : 'No posts yet'}</strong>
            <p className="muted small">
              {debouncedSearch
                ? `Nothing matched "${debouncedSearch}". Try a different keyword.`
                : 'Be the first to share a photo or update with the community!'}
            </p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onComment={handleComment}
                onDeleteComment={handleDeleteComment}
                onDelete={handleDelete}
                onShowLikes={setLikesPost}
                onOpenImage={setLightboxImg}
              />
            ))}

            <div className="pagination">
              <span className="muted small">
                Showing {posts.length} of {pagination.totalPosts} posts · Page {pagination.page}/{pagination.totalPages}
              </span>
              {pagination.hasNextPage && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={loadingMore}
                  onClick={() => loadPosts(pagination.page + 1, true)}
                >
                  {loadingMore ? 'Loading...' : 'Load More Posts'}
                </button>
              )}
            </div>
          </>
        )}
      </main>

      <nav className="bottom-nav">
        {TABS.slice(0, 2).map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" className={tab === t.id ? 'active' : ''} onClick={() => selectTab(t)}>
              <Icon size={20} />
              <span>{t.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          className="fab"
          onClick={() => {
            if (!isAuth) return navigate('/login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => composerRef.current?.focus(), 200);
          }}
          aria-label="Create post"
        >
          <Plus size={22} />
        </button>
        {TABS.slice(2).map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" className={tab === t.id ? 'active' : ''} onClick={() => selectTab(t)}>
              <Icon size={20} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      <LikesModal post={likesPost} onClose={() => setLikesPost(null)} />

      {lightboxImg && (
        <div className="lightbox-backdrop" onClick={() => setLightboxImg('')}>
          <button type="button" className="lightbox-close" onClick={() => setLightboxImg('')} aria-label="Close">
            <X size={22} />
          </button>
          <img src={lightboxImg} alt="Full view" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}
