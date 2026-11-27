import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { LevelId, UserAccount, UserRole } from '../types/learning';

const SESSION_TIMESTAMP_KEY = 'lingualearn_session_active_at';
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours inactivity limit
const BOOTSTRAP_ADMIN_EMAIL = 'akinmuseresarah@gmail.com';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserAccount | null;
  authReady: boolean;
  sessionExpiredNotice: string | null;
  clearSessionNotice: () => void;
  registerStudent: (params: {
    fullName: string;
    email: string;
    password: string;
    learningLevel: LevelId;
  }) => Promise<UserAccount>;
  signInWithEmail: (
    email: string,
    password: string,
    requiredPortal?: 'student' | 'staff'
  ) => Promise<UserAccount>;
  signInWithGoogle: (
    preferredLevel?: LevelId,
    requiredPortal?: 'student' | 'staff'
  ) => Promise<UserAccount>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateUserProfile: (updates: {
    fullName: string;
    learningLevel: LevelId;
    bio?: string;
  }) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email address or password. Please verify your credentials or reset your password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few moments before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing authentication.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in your Firebase Console (Authentication → Sign-in method → Email/Password). Please enable it or use Google Sign-In.';
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return 'Authentication could not be completed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);

  const touchSession = () => {
    try {
      localStorage.setItem(SESSION_TIMESTAMP_KEY, String(Date.now()));
    } catch {
      // Ignore storage failures
    }
  };

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setAuthReady(true);
        return;
      }

      // Check session expiration window
      try {
        const lastActiveRaw = localStorage.getItem(SESSION_TIMESTAMP_KEY);
        if (lastActiveRaw) {
          const elapsed = Date.now() - Number(lastActiveRaw);
          if (elapsed > SESSION_MAX_AGE_MS) {
            localStorage.removeItem(SESSION_TIMESTAMP_KEY);
            await signOut(auth);
            setSessionExpiredNotice('Your session expired for security. Please sign in again.');
            setFirebaseUser(null);
            setProfile(null);
            setAuthReady(true);
            return;
          }
        }
        touchSession();
      } catch {
        // Continue normally
      }

      setFirebaseUser(user);

      // Ensure user document exists or subscribe to live profile updates
      const userRef = doc(db, 'users', user.uid);
      unsubProfile = onSnapshot(
        userRef,
        async (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserAccount);
            setAuthReady(true);
          } else {
            // Auto-create profile if signed in via Google or missing doc
            const isBootstrapAdmin =
              user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified;
            const defaultRole: UserRole = isBootstrapAdmin ? 'ADMINISTRATOR' : 'STUDENT';
            const fallbackName =
              user.displayName?.trim() ||
              user.email?.split('@')[0]?.replace(/[._-]/g, ' ') ||
              'LinguaLearn Learner';

            try {
              await setDoc(userRef, {
                uid: user.uid,
                fullName: fallbackName,
                email: (user.email || '').toLowerCase(),
                role: defaultRole,
                status: 'ACTIVE',
                learningLevel: 'beginner',
                bio: '',
                badges: [],
                completedLessonIds: [],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
            }
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      );
    });

    return () => {
      if (unsubProfile) unsubProfile();
      unsubAuth();
    };
  }, []);

  const ensureUserDocument = async (
    user: User,
    options?: { fullName?: string; learningLevel?: LevelId }
  ): Promise<UserAccount> => {
    const userRef = doc(db, 'users', user.uid);
    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
    }

    if (snap.exists()) {
      return snap.data() as UserAccount;
    }

    const isBootstrapAdmin =
      user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified;
    const role: UserRole = isBootstrapAdmin ? 'ADMINISTRATOR' : 'STUDENT';
    const fullName =
      options?.fullName?.trim() ||
      user.displayName?.trim() ||
      user.email?.split('@')[0] ||
      'LinguaLearn Learner';

    const newProfilePayload = {
      uid: user.uid,
      fullName,
      email: (user.email || '').toLowerCase(),
      role,
      status: 'ACTIVE' as const,
      learningLevel: options?.learningLevel || 'beginner',
      bio: '',
      badges: [],
      completedLessonIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(userRef, newProfilePayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
    }

    return {
      ...newProfilePayload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const registerStudent = async (params: {
    fullName: string;
    email: string;
    password: string;
    learningLevel: LevelId;
  }): Promise<UserAccount> => {
    const cred = await createUserWithEmailAndPassword(
      auth,
      params.email.trim(),
      params.password
    );
    await updateProfile(cred.user, { displayName: params.fullName.trim() });
    await sendEmailVerification(cred.user).catch(() => {});
    touchSession();
    const account = await ensureUserDocument(cred.user, {
      fullName: params.fullName.trim(),
      learningLevel: params.learningLevel,
    });
    setProfile(account);
    return account;
  };

  const signInWithEmail = async (
    email: string,
    password: string,
    requiredPortal?: 'student' | 'staff'
  ): Promise<UserAccount> => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    touchSession();
    const account = await ensureUserDocument(cred.user);

    if (account.status === 'SUSPENDED') {
      await signOut(auth);
      throw new Error(
        'This account has been suspended by an administrator. Please contact support for assistance.'
      );
    }

    if (requiredPortal === 'staff' && account.role === 'STUDENT') {
      await signOut(auth);
      throw new Error(
        'Access denied: This account is registered as a Student. Please use the standard Student Sign In page.'
      );
    }

    setProfile(account);
    return account;
  };

  const signInWithGoogle = async (
    preferredLevel: LevelId = 'beginner',
    requiredPortal?: 'student' | 'staff'
  ): Promise<UserAccount> => {
    const cred = await signInWithPopup(auth, googleProvider);
    touchSession();
    const account = await ensureUserDocument(cred.user, {
      learningLevel: preferredLevel,
    });

    if (account.status === 'SUSPENDED') {
      await signOut(auth);
      throw new Error(
        'This account has been suspended by an administrator. Please contact support for assistance.'
      );
    }

    if (requiredPortal === 'staff' && account.role === 'STUDENT') {
      await signOut(auth);
      throw new Error(
        'Access denied: This Google account has a Student role. Staff dashboards require an Instructor or Administrator account.'
      );
    }

    setProfile(account);
    return account;
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const updateUserProfile = async (updates: {
    fullName: string;
    learningLevel: LevelId;
    bio?: string;
  }) => {
    if (!firebaseUser) throw new Error('You must be signed in to update your profile.');
    const trimmedName = updates.fullName.trim();
    if (trimmedName.length < 2) {
      throw new Error('Full name must be at least 2 characters.');
    }

    await updateProfile(firebaseUser, { displayName: trimmedName });

    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        fullName: trimmedName,
        learningLevel: updates.learningLevel,
        bio: (updates.bio ?? '').trim().slice(0, 400),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const resendVerificationEmail = async () => {
    if (!firebaseUser) return;
    await sendEmailVerification(firebaseUser);
  };

  const refreshVerificationStatus = async () => {
    if (!firebaseUser) return false;
    await reload(firebaseUser);
    return auth.currentUser?.emailVerified ?? false;
  };

  const signOutUser = async () => {
    try {
      localStorage.removeItem(SESSION_TIMESTAMP_KEY);
    } catch {
      // Ignore storage error
    }
    await signOut(auth);
    setProfile(null);
    setFirebaseUser(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      authReady,
      sessionExpiredNotice,
      clearSessionNotice: () => setSessionExpiredNotice(null),
      registerStudent,
      signInWithEmail,
      signInWithGoogle,
      sendPasswordReset,
      updateUserProfile,
      resendVerificationEmail,
      refreshVerificationStatus,
      signOutUser,
    }),
    [firebaseUser, profile, authReady, sessionExpiredNotice]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
