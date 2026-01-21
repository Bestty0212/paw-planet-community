import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../firebase/firestore';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UserDog {
  id: string;
  name: string;
  breed?: string;
  age?: number;
}

export interface AppStateContextValue {
  user: User | null;
  profile: UserProfile | null;
  dogs: UserDog[];
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setDogs: React.Dispatch<React.SetStateAction<UserDog[]>>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AppStateContext = createContext<AppStateContextValue | undefined>(
  undefined
);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface AppStateProviderProps {
  children: ReactNode;
}

export function AppStateProvider({ children }: AppStateProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dogs, setDogs] = useState<UserDog[]>([]);

  const value: AppStateContextValue = {
    user,
    profile,
    dogs,
    setUser,
    setProfile,
    setDogs,
  };

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (ctx === undefined) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
