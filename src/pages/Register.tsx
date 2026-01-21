import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../firebase/auth';
import { useAppState } from '../context/AppStateContext';
import { createUserProfile, getUserProfile, type UserProfile } from '../firebase/firestore';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    dogName: '',
    breed: '',
    age: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, setProfile } = useAppState();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await registerUser(formData.email, formData.password, formData.displayName);
      setUser(user);

      // Create user profile - 只包含有值的字段，避免 undefined 导致 Firestore 报错
      const profileData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        email: formData.email,
        displayName: formData.displayName,
      };
      if (formData.dogName?.trim()) profileData.dogName = formData.dogName.trim();
      if (formData.breed?.trim()) profileData.breed = formData.breed.trim();
      if (formData.age?.trim()) {
        const ageNum = parseInt(formData.age, 10);
        if (!isNaN(ageNum)) profileData.age = ageNum;
      }
      await createUserProfile(user.uid, profileData);

      // Load the created profile
      const createdProfile = await getUserProfile(user.uid);
      if (createdProfile) {
        setProfile(createdProfile);
      }

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="card max-w-md w-full">
        <div className="text-center mb-6">
          <span className="text-5xl mb-4 block">🐾</span>
          <h1 className="text-3xl font-bold text-brown mb-2">Join Paw Planet!</h1>
          <p className="text-gray-600">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-brown mb-1">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-brown mb-1">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              className="input-field"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-brown mb-1">
              Your Name
            </label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              value={formData.displayName}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label htmlFor="dogName" className="block text-sm font-medium text-brown mb-1">
              Dog's Name (Optional)
            </label>
            <input
              id="dogName"
              name="dogName"
              type="text"
              value={formData.dogName}
              onChange={handleChange}
              className="input-field"
              placeholder="Buddy"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="breed" className="block text-sm font-medium text-brown mb-1">
                Breed (Optional)
              </label>
              <input
                id="breed"
                name="breed"
                type="text"
                value={formData.breed}
                onChange={handleChange}
                className="input-field"
                placeholder="Golden Retriever"
              />
            </div>

            <div>
              <label htmlFor="age" className="block text-sm font-medium text-brown mb-1">
                Age (Optional)
              </label>
              <input
                id="age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
                className="input-field"
                placeholder="3"
                min="0"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-warm-gold hover:underline font-medium">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;


