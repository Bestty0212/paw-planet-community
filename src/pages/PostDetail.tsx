import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Post, Comment } from '../firebase/firestore';
import { getPost, addComment, deletePost, toggleLike } from '../firebase/firestore';
import { useAppState } from '../context/AppStateContext';
import { formatDate } from '../utils/formatDate';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const PostDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAppState();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadPost();
  }, [id]);

  useEffect(() => {
    if (post && user) {
      setIsLiked(post.likes?.includes(user.uid) || false);
      setLikeCount(post.likes?.length || 0);
    }
  }, [post, user]);

  const loadPost = async () => {
    if (!id) return;
    try {
      const postData = await getPost(id);
      setPost(postData);
    } catch (error) {
      console.error('Error loading post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user || !post || isSubmitting) return;

    setIsSubmitting(true);
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount(newIsLiked ? likeCount + 1 : likeCount - 1);

    try {
      await toggleLike(post.id, user.uid, isLiked);
      await loadPost();
    } catch (error) {
      setIsLiked(!newIsLiked);
      setLikeCount(newIsLiked ? likeCount - 1 : likeCount + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !post || !commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addComment(post.id, {
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userAvatar: user.photoURL || '',
        content: commentText.trim(),
      });
      setCommentText('');
      await loadPost();
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!post || !user || post.userId !== user.uid) return;
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await deletePost(post.id);
      navigate('/');
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          icon="🐕"
          title="Post not found"
          message="This post might have been deleted or doesn't exist."
        />
      </div>
    );
  }

  const displayImages = post.images || [];
  const imageGridClass = displayImages.length === 1 
    ? 'grid-cols-1' 
    : displayImages.length === 2 
    ? 'grid-cols-2' 
    : displayImages.length === 4
    ? 'grid-cols-2'
    : 'grid-cols-3';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-brown hover:text-warm-gold transition-colors"
      >
        ← Back
      </button>

      <div className="card mb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <img
              src={post.userAvatar || 'https://via.placeholder.com/40'}
              alt={post.userName}
              className="w-12 h-12 rounded-full border-2 border-warm-gold object-cover"
            />
            <div>
              <Link to={`/user/${post.userId}`} className="font-semibold text-brown hover:text-warm-gold">
                {post.userName}
              </Link>
              <p className="text-sm text-gray-500">{formatDate(post.createdAt)}</p>
            </div>
          </div>

          {user && post.userId === user.uid && (
            <button
              onClick={handleDelete}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Delete
            </button>
          )}
        </div>

        {/* Content */}
        {post.content && (
          <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</p>
        )}

        {/* Images */}
        {displayImages.length > 0 && (
          <div className={`grid ${imageGridClass} gap-2 mb-4 rounded-xl overflow-hidden`}>
            {displayImages.map((image, index) => (
              <div key={index} className="relative aspect-square overflow-hidden bg-gray-100">
                <img
                  src={image}
                  alt={`Post image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center space-x-6 pt-4 border-t border-light-cream">
          <button
            onClick={handleLike}
            disabled={!user || isSubmitting}
            className={`flex items-center space-x-2 transition-all ${
              isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
            } ${isLiked ? 'animate-pulse' : ''}`}
          >
            <span className="text-2xl">{isLiked ? '❤️' : '🤍'}</span>
            <span className="font-medium">{likeCount}</span>
          </button>

          <div className="flex items-center space-x-2 text-gray-500">
            <span className="text-2xl">💬</span>
            <span className="font-medium">{post.comments?.length || 0}</span>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="card">
        <h2 className="text-xl font-bold text-brown mb-4">Comments</h2>

        {/* Comment Form */}
        {user ? (
          <form onSubmit={handleComment} className="mb-6">
            <div className="flex space-x-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="input-field flex-1"
                disabled={isSubmitting}
              />
              <button
                type="submit"
                disabled={!commentText.trim() || isSubmitting}
                className="btn-primary"
              >
                Post
              </button>
            </div>
          </form>
        ) : (
          <p className="text-gray-500 mb-4">
            <Link to="/login" className="text-warm-gold hover:underline">
              Login
            </Link>
            {' '}to comment
          </p>
        )}

        {/* Comments List */}
        <div className="space-y-4">
          {post.comments && post.comments.length > 0 ? (
            post.comments.map((comment: Comment) => (
              <div key={comment.id} className="flex space-x-3">
                <img
                  src={comment.userAvatar || 'https://via.placeholder.com/32'}
                  alt={comment.userName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="font-semibold text-sm text-brown">{comment.userName}</p>
                    <p className="text-gray-700">{comment.content}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 ml-3">
                    {formatDate(comment.createdAt)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No comments yet. Be the first to comment!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
