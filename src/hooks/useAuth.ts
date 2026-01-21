import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { useAuthStore } from '../context/authStore';
import { getUserProfile } from '../firebase/firestore';

export const useAuth = () => {
  const { setUser, setProfile } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        // Load user profile
        const profile = await getUserProfile(user.uid);
        setProfile(profile);
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => unsubscribe();
  }, [setUser, setProfile]);
};
