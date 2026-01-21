import { Link, useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { logoutUser } from '../firebase/auth';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, setUser, setProfile, setDogs } = useAppState();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
    setDogs([]);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-off-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 bg-off-white border-b border-light-cream z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🐾</span>
              <span className="text-xl font-bold text-brown">Paw Planet</span>
            </Link>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <input
                type="text"
                placeholder="Search posts..."
                className="w-full px-4 py-2 rounded-full border border-light-cream bg-white focus:outline-none focus:ring-2 focus:ring-warm-gold"
              />
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <Link to="/create" className="btn-primary">
                    + Create Post
                  </Link>
                  <Link to="/profile" className="flex items-center space-x-2">
                    <img
                      src={profile?.avatar || user.photoURL || 'https://via.placeholder.com/40'}
                      alt={user.displayName || 'User'}
                      className="w-10 h-10 rounded-full border-2 border-warm-gold object-cover"
                    />
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-brown hover:text-warm-gold transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn-primary">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-16 pb-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
