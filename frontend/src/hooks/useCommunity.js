import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getPostLikeState, toggleLike, getComments, addComment, toggleCommentLike,
} from '../services/communityService';

export function useCommunity(postId) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const alive = useRef(true);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const load = useCallback(async () => {
    if (!postId) return;
    setLoading(true); setError('');
    const [ls, cs] = await Promise.all([getPostLikeState(postId), getComments(postId)]);
    if (!alive.current) return;
    if (ls.success) { setLiked(ls.data.liked); setLikeCount(ls.data.count); }
    if (cs.success) setComments(cs.data); else setError(cs.error || 'No cargamos los comentarios.');
    setLoading(false);
  }, [postId]);

  useEffect(() => { load(); }, [load]);

  const handleAuthError = (res) => {
    if (res && res.code === 'UNAUTHENTICATED') { setAuthRequired(true); return true; }
    return false;
  };

  const onToggleLike = useCallback(async () => {
    const res = await toggleLike(postId);
    if (handleAuthError(res)) return;
    if (res.success) { setLiked(res.data.liked); setLikeCount(res.data.count); }
  }, [postId]);

  const onSubmitComment = useCallback(async (body, parentId, meta) => {
    setSubmitting(true);
    const res = await addComment(postId, body, parentId, meta);
    setSubmitting(false);
    if (handleAuthError(res)) return { ok: false };
    if (!res.success) return { ok: false, error: res.error };
    setComments((prev) => {
      if (!parentId) return [res.data, ...prev];
      // inserta en replies del padre (inmutable)
      const inject = (nodes) => nodes.map((n) =>
        n.id === parentId ? { ...n, replies: [...(n.replies || []), res.data] } : { ...n, replies: n.replies ? inject(n.replies) : [] }
      );
      return inject(prev);
    });
    return { ok: true };
  }, [postId]);

  const onToggleCommentLike = useCallback(async (commentId) => {
    const res = await toggleCommentLike(postId, commentId);
    if (handleAuthError(res)) return;
    if (res.success) {
      const patch = (nodes) => nodes.map((n) =>
        n.id === commentId ? { ...n, myLiked: res.data.myLiked, likes: res.data.likes }
                           : { ...n, replies: n.replies ? patch(n.replies) : [] }
      );
      setComments((prev) => patch(prev));
    }
  }, [postId]);

  const clearAuthRequired = useCallback(() => setAuthRequired(false), []);

  return {
    liked, likeCount, comments, loading, error, submitting, authRequired,
    reload: load, onToggleLike, onSubmitComment, onToggleCommentLike, clearAuthRequired,
  };
}
export default useCommunity;