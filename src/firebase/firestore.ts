import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';

// Types
export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  images: string[];
  likes: string[]; // Array of user IDs who liked
  comments: Comment[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Timestamp;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  dogName?: string;
  breed?: string;
  age?: number;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

// 过滤掉 undefined，Firestore 不支持 undefined
const stripUndefined = <T extends Record<string, unknown>>(obj: T): Partial<T> =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;

// Posts
export const createPost = async (postData: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'likes' | 'comments'>) => {
  const cleaned = stripUndefined(postData as Record<string, unknown>);
  const docRef = await addDoc(collection(db, 'posts'), {
    ...cleaned,
    likes: [],
    comments: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const getPost = async (postId: string): Promise<Post | null> => {
  const docRef = doc(db, 'posts', postId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Post;
  }
  return null;
};

export const getAllPosts = async (): Promise<Post[]> => {
  const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Post[];
};

export const getUserPosts = async (userId: string): Promise<Post[]> => {
  const q = query(
    collection(db, 'posts'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Post[];
};

export const deletePost = async (postId: string): Promise<void> => {
  await deleteDoc(doc(db, 'posts', postId));
};

export const toggleLike = async (postId: string, userId: string, isLiked: boolean): Promise<void> => {
  const postRef = doc(db, 'posts', postId);
  const postSnap = await getDoc(postRef);
  if (postSnap.exists()) {
    const currentLikes = postSnap.data().likes || [];
    const updatedLikes = isLiked
      ? currentLikes.filter((id: string) => id !== userId)
      : [...currentLikes, userId];
    await updateDoc(postRef, {
      likes: updatedLikes,
      updatedAt: serverTimestamp(),
    });
  }
};

export const addComment = async (postId: string, comment: Omit<Comment, 'id' | 'createdAt'>): Promise<void> => {
  const postRef = doc(db, 'posts', postId);
  const postSnap = await getDoc(postRef);
  if (postSnap.exists()) {
    const currentComments = postSnap.data().comments || [];
    const newComment = {
      ...stripUndefined(comment as Record<string, unknown>),
      id: Date.now().toString(),
      createdAt: serverTimestamp() as Timestamp,
    };
    await updateDoc(postRef, {
      comments: [...currentComments, newComment],
      updatedAt: serverTimestamp(),
    });
  }
};

// User Profiles
export const createUserProfile = async (userId: string, profileData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>) => {
  await addDoc(collection(db, 'profiles'), {
    ...profileData,
    id: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const q = query(collection(db, 'profiles'), where('id', '==', userId));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: userId, ...doc.data() } as UserProfile;
  }
  return null;
};

export const updateUserProfile = async (userId: string, updates: Partial<UserProfile>): Promise<void> => {
  const q = query(collection(db, 'profiles'), where('id', '==', userId));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const docRef = querySnapshot.docs[0].ref;
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } else {
    // Create profile if it doesn't exist
    await createUserProfile(userId, {
      id: userId,
      email: updates.email || '',
      displayName: updates.displayName || '',
      ...updates,
    } as Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>);
  }
};
