import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { useAppState } from '../context/AppStateContext';
import { getUserProfile } from '../firebase/firestore';

export const useAuth = () => {
  const { setUser, setProfile, setDogs } = useAppState();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const profile = await getUserProfile(user.uid);
        setProfile(profile);
      } else {
        setUser(null);
        setProfile(null);
        setDogs([]);
      }
    });

    return () => unsubscribe();
  }, [setUser, setProfile, setDogs]);
};
