import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { createPost } from '../firebase/firestore';
import { uploadImage } from '../firebase/storage';
import ImageUpload from '../components/ImageUpload';

interface ImageFile {
  file: File;
  preview: string;
}

const CreatePost = () => {
  const { user, profile } = useAppState();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [images, setImages] = useState<ImageFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!content.trim() && images.length === 0) {
      setError('Please add some content or images');
      return;
    }

    setUploading(true);
    setError('');

    try {
      // Upload images to Firebase Storage
      const uploadedImageUrls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        const path = `posts/${user.uid}/${Date.now()}_${i}_${images[i].file.name}`;
        const url = await uploadImage(images[i].file, path);
        uploadedImageUrls.push(url);
      }

      // Create post（userAvatar 不存在时用 ''，避免 undefined 导致 Firestore 报错）
      await createPost({
        userId: user.uid,
        userName: user.displayName || profile?.displayName || 'Anonymous',
        userAvatar: user.photoURL || profile?.avatar || '',
        content: content.trim(),
        images: uploadedImageUrls,
      });

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create post');
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="card text-center">
          <p className="text-gray-600 mb-4">Please login to create a post</p>
          <button onClick={() => navigate('/login')} className="btn-primary">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="card">
        <h1 className="text-2xl font-bold text-brown mb-6">Create New Post</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="content" className="block text-sm font-medium text-brown mb-2">
              What's on your mind?
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              className="input-field resize-none"
              placeholder="Share your furry friend's adventures..."
            />
          </div>

          <ImageUpload images={images} onImagesChange={setImages} maxImages={9} />

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={uploading || (!content.trim() && images.length === 0)}
              className="btn-primary flex-1"
            >
              {uploading ? 'Posting...' : 'Post'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-2 rounded-full border border-light-cream hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;
