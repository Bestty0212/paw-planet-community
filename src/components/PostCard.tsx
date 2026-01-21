import { Link } from 'react-router-dom';
import type { Post } from '../firebase/firestore';
import { formatDate } from '../utils/formatDate';
import { useAppState } from '../context/AppStateContext';
import { toggleLike } from '../firebase/firestore';
import { useState } from 'react';

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

const PostCard = ({ post, onUpdate }: PostCardProps) => {
  const { user } = useAppState();
  const [isLiked, setIsLiked] = useState(post.likes?.includes(user?.uid || '') || false);
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!user || isLiking) return;
    
    setIsLiking(true);
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount(newIsLiked ? likeCount + 1 : likeCount - 1);

    try {
      await toggleLike(post.id, user.uid, isLiked);
      if (onUpdate) onUpdate();
    } catch (error) {
      // Revert on error
      setIsLiked(!newIsLiked);
      setLikeCount(newIsLiked ? likeCount - 1 : likeCount + 1);
    } finally {
      setIsLiking(false);
    }
  };

  const displayImages = post.images?.slice(0, 9) || [];
  const imageGridClass = displayImages.length === 1 
    ? 'grid-cols-1' 
    : displayImages.length === 2 
    ? 'grid-cols-2' 
    : displayImages.length === 4
    ? 'grid-cols-2'
    : 'grid-cols-3';

  return (
    <div className="card mb-6">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-4">
        <img
          src={post.userAvatar || 'https://via.placeholder.com/40?text=🐕'}
          alt={post.userName}
          className="w-12 h-12 rounded-full border-2 border-warm-gold object-cover"
        />
        <div className="flex-1">
          <Link to={`/user/${post.userId}`} className="font-semibold text-brown hover:text-warm-gold">
            {post.userName}
          </Link>
          <p className="text-sm text-gray-500">{formatDate(post.createdAt)}</p>
        </div>
      </div>

      {/* Content */}
      {post.content && (
        <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</p>
      )}

      {/* Images */}
      {displayImages.length > 0 && (
        <Link to={`/post/${post.id}`}>
          <div className={`grid ${imageGridClass} gap-2 mb-4 rounded-xl overflow-hidden`}>
            {displayImages.map((image, index) => (
              <div key={index} className="relative aspect-square overflow-hidden bg-gray-100">
                <img
                  src={image}
                  alt={`Post image ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                />
              </div>
            ))}
          </div>
        </Link>
      )}

      {/* Actions */}
      <div className="flex items-center space-x-6 pt-4 border-t border-light-cream">
        <button
          onClick={handleLike}
          disabled={!user || isLiking}
          className={`flex items-center space-x-2 transition-all ${
            isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
          } ${isLiked ? 'animate-pulse' : ''}`}
        >
          <span className="text-2xl">{isLiked ? '❤️' : '🤍'}</span>
          <span className="font-medium">{likeCount}</span>
        </button>

        <Link
          to={`/post/${post.id}`}
          className="flex items-center space-x-2 text-gray-500 hover:text-warm-gold transition-colors"
        >
          <span className="text-2xl">💬</span>
          <span className="font-medium">{post.comments?.length || 0}</span>
        </Link>
      </div>
    </div>
  );
};

export default PostCard;
