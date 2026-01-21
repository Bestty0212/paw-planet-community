import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import type { UserProfile } from '../firebase/firestore';
import { getUserPosts, updateUserProfile } from '../firebase/firestore';
import { uploadImage } from '../firebase/storage';
import type { Post } from '../firebase/firestore';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { updateUserProfile as updateAuthProfile } from '../firebase/auth';

const Profile = () => {
  const { user, profile, setProfile } = useAppState();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    dogName: '',
    breed: '',
    age: '',
    bio: '',
    avatar: '',
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadProfile();
    loadPosts();
  }, [user]);

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        dogName: profile.dogName || '',
        breed: profile.breed || '',
        age: profile.age?.toString() || '',
        bio: profile.bio || '',
        avatar: profile.avatar || user?.photoURL || '',
      });
    }
  }, [profile]);

  const loadProfile = async () => {
    if (!user) return;
    // Profile is loaded via auth store
  };

  const loadPosts = async () => {
    if (!user) return;
    try {
      const userPosts = await getUserPosts(user.uid);
      setPosts(userPosts);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const path = `avatars/${user.uid}/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);
      setFormData({ ...formData, avatar: url });
      await updateAuthProfile(user, { photoURL: url });
    } catch (error) {
      console.error('Error uploading avatar:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setUploading(true);
    try {
      const updates: Partial<UserProfile> = {
        displayName: formData.displayName,
        dogName: formData.dogName || undefined,
        breed: formData.breed || undefined,
        age: formData.age ? parseInt(formData.age) : undefined,
        bio: formData.bio || undefined,
        avatar: formData.avatar || undefined,
      };

      await updateUserProfile(user.uid, updates);
      await updateAuthProfile(user, {
        displayName: formData.displayName,
        photoURL: formData.avatar || undefined,
      });

      setProfile({
        ...profile!,
        ...updates,
      } as UserProfile);

      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
          <div className="relative">
            <img
              src={formData.avatar || 'https://via.placeholder.com/120'}
              alt={formData.displayName || 'Profile'}
              className="w-24 h-24 rounded-full border-4 border-warm-gold object-cover"
            />
            {editing && (
              <label className="absolute bottom-0 right-0 bg-warm-gold text-white rounded-full p-2 cursor-pointer hover:bg-opacity-90">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploading}
                />
                📷
              </label>
            )}
          </div>

          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="input-field"
                  placeholder="Your Name"
                />
                <input
                  type="text"
                  value={formData.dogName}
                  onChange={(e) => setFormData({ ...formData, dogName: e.target.value })}
                  className="input-field"
                  placeholder="Dog's Name"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                    className="input-field"
                    placeholder="Breed"
                  />
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="input-field"
                    placeholder="Age"
                  />
                </div>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Bio"
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleSave}
                    disabled={uploading}
                    className="btn-primary"
                  >
                    {uploading ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      if (profile) {
                        setFormData({
                          displayName: profile.displayName || '',
                          dogName: profile.dogName || '',
                          breed: profile.breed || '',
                          age: profile.age?.toString() || '',
                          bio: profile.bio || '',
                          avatar: profile.avatar || user?.photoURL || '',
                        });
                      }
                    }}
                    className="px-6 py-2 rounded-full border border-light-cream hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h1 className="text-2xl font-bold text-brown mb-1">
                  {formData.displayName || 'Anonymous'}
                </h1>
                {formData.dogName && (
                  <p className="text-lg text-gray-600 mb-2">
                    🐕 {formData.dogName}
                    {formData.breed && ` • ${formData.breed}`}
                    {formData.age && ` • ${formData.age} years old`}
                  </p>
                )}
                {formData.bio && (
                  <p className="text-gray-700 mt-2">{formData.bio}</p>
                )}
                <button
                  onClick={() => setEditing(true)}
                  className="mt-4 btn-secondary"
                >
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* My Posts */}
      <div>
        <h2 className="text-xl font-bold text-brown mb-4">My Posts</h2>
        {loading ? (
          <LoadingSpinner />
        ) : posts.length === 0 ? (
          <EmptyState
            icon="📝"
            title="No posts yet"
            message="Start sharing your furry friend's adventures!"
          />
        ) : (
          <div>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={loadPosts} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
