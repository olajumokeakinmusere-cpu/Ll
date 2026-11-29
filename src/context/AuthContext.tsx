import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import {
  clearSupabaseSessionActivity,
  fetchProfileById,
  formatSupabaseAuthError,
  isSupabaseSchemaMissingError,
  isSupabaseSessionStale,
  refreshSupabaseVerificationStatus,
  registerStudentWithSupabase,
  resendSupabaseVerificationEmail,
  sendSupabasePasswordReset,
  signInWithSupabaseEmail,
  signInWithSupabaseGoogle,
  signOutSupabase,
  touchSupabaseSessionActivity,
  updateSupabasePassword,
  updateSupabaseUserProfile,
  uploadProfileAvatar,
} from '../lib/supabaseAuth';
import { LevelId, UserAccount } from '../types/learning';

const OAUTH_PORTAL_KEY = 'lingualearn_oauth_portal';

interface AuthContextValue {
  authUser: User | null;
  profile: UserAccount | null;
  authReady: boolean;
  schemaError: string | null;
  passwordRecoveryMode: boolean;
  sessionExpiredNotice: string | null;
  clearSessionNotice: () => void;
  refreshProfile: () => Promise<void>;
  registerStudent: (params: {
    fullName: string;
    email: string;
    password: string;
    learningLevel: LevelId;
  }) => Promise<{ account: UserAccount | null; requiresEmailConfirmation: boolean }>;
  signInWithEmail: (
    email: string,
    password: string,
    requiredPortal?: 'student' | 'staff'
  ) => Promise<UserAccount>;
  signInWithGoogle: (
    preferredLevel?: LevelId,
    requiredPortal?: 'student' | 'staff'
  ) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  completePasswordRecovery: (newPassword: string) => Promise<void>;
  updateUserProfile: (updates: {
    fullName: string;
    learningLevel: LevelId;
    bio?: string;
    avatarUrl?: string;
    avatarPath?: string | null;
  }) => Promise<void>;
  uploadAvatar: (file: File) => Promise<string>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export { formatSupabaseAuthError };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [passwordRecoveryMode, setPasswordRecoveryMode] = useState(false);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);

  const loadProfileForUser = useCallback(async (user: User | null) => {
    if (!user) {
      setAuthUser(null);
      setProfile(null);
      setSchemaError(null);
      setAuthReady(true);
      return;
    }

    if (isSupabaseSessionStale()) {
      clearSupabaseSessionActivity();
      await signOutSupabase().catch(() => {});
      setSessionExpiredNotice('Your session expired for security. Please sign in again.');
      setAuthUser(null);
      setProfile(null);
      setAuthReady(true);
      return;
    }

    touchSupabaseSessionActivity();
    setAuthUser(user);

    try {
      const account = await fetchProfileById(user.id);
      if (!account) {
        setProfile(null);
        setSchemaError(
          'Your user profile record was not found in public.profiles yet. Ensure supabase/schema.sql triggers are installed.'
        );
        setAuthReady(true);
        return;
      }

      // Enforce staff portal separation if returning from an OAuth redirect
      let oauthPortal: string | null = null;
      try {
        oauthPortal = sessionStorage.getItem(OAUTH_PORTAL_KEY);
        if (oauthPortal) sessionStorage.removeItem(OAUTH_PORTAL_KEY);
      } catch {
        // Ignore storage errors
      }

      if (oauthPortal === 'staff' && account.role === 'STUDENT') {
        await signOutSupabase().catch(() => {});
        setSessionExpiredNotice(
          'Access denied: This account has a Student role. Staff workspaces require an Instructor or Administrator account.'
        );
        setAuthUser(null);
        setProfile(null);
        setAuthReady(true);
        return;
      }

      setSchemaError(null);
      setProfile(account);
      setAuthReady(true);
    } catch (err) {
      if (isSupabaseSchemaMissingError(err)) {
        setSchemaError(
          'Supabase database tables are awaiting setup. Execute supabase/schema.sql in your Supabase SQL Editor and refresh.'
        );
      } else {
        setSchemaError(formatSupabaseAuthError(err));
      }
      setProfile(null);
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSchemaError(
        'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY) are not configured.'
      );
      setAuthReady(true);
      return;
    }

    const supabase = getSupabaseClient();
    let mounted = true;

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash || '';
      if (params.get('auth_action') === 'recovery' || hash.includes('type=recovery')) {
        setPasswordRecoveryMode(true);
      }
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        return loadProfileForUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthReady(true);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecoveryMode(true);
      }

      if (event === 'SIGNED_OUT') {
        setPasswordRecoveryMode(false);
        setAuthUser(null);
        setProfile(null);
        setSchemaError(null);
        setAuthReady(true);
        return;
      }

      // Avoid blocking Supabase auth callback directly
      setTimeout(() => {
        if (mounted) {
          void loadProfileForUser(session?.user ?? null);
        }
      }, 0);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadProfileForUser]);

  const refreshProfile = useCallback(async () => {
    if (!authUser) return;
    try {
      const latest = await fetchProfileById(authUser.id);
      if (latest) {
        setProfile(latest);
        setSchemaError(null);
      }
    } catch (err) {
      if (isSupabaseSchemaMissingError(err)) {
        setSchemaError(
          'Supabase database tables are awaiting setup. Execute supabase/schema.sql in your Supabase SQL Editor and refresh.'
        );
      }
    }
  }, [authUser]);

  const registerStudent = useCallback(
    async (params: {
      fullName: string;
      email: string;
      password: string;
      learningLevel: LevelId;
    }) => {
      const result = await registerStudentWithSupabase(params);
      if (result.user) {
        setAuthUser(result.user);
      }
      if (result.account) {
        setProfile(result.account);
        setSchemaError(null);
      }
      return {
        account: result.account,
        requiresEmailConfirmation: result.requiresEmailConfirmation,
      };
    },
    []
  );

  const signInWithEmail = useCallback(
    async (
      email: string,
      password: string,
      requiredPortal?: 'student' | 'staff'
    ): Promise<UserAccount> => {
      const account = await signInWithSupabaseEmail(email, password, requiredPortal);
      const supabase = getSupabaseClient();
      const { data } = await supabase.auth.getUser();
      setAuthUser(data.user ?? null);
      setProfile(account);
      setSchemaError(null);
      return account;
    },
    []
  );

  const signInWithGoogle = useCallback(
    async (
      preferredLevel: LevelId = 'beginner',
      requiredPortal: 'student' | 'staff' = 'student'
    ) => {
      try {
        sessionStorage.setItem(OAUTH_PORTAL_KEY, requiredPortal);
      } catch {
        // Ignore storage errors
      }
      await signInWithSupabaseGoogle(preferredLevel, requiredPortal);
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendSupabasePasswordReset(email);
  }, []);

  const completePasswordRecovery = useCallback(async (newPassword: string) => {
    await updateSupabasePassword(newPassword);
    setPasswordRecoveryMode(false);
    if (typeof window !== 'undefined' && window.location.search.includes('auth_action=recovery')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('auth_action');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
  }, []);

  const updateUserProfile = useCallback(
    async (updates: {
      fullName: string;
      learningLevel: LevelId;
      bio?: string;
      avatarUrl?: string;
      avatarPath?: string | null;
    }) => {
      if (!authUser) {
        throw new Error('You must be signed in to update your profile.');
      }
      const updated = await updateSupabaseUserProfile(authUser.id, updates);
      setProfile(updated);
    },
    [authUser]
  );

  const uploadAvatar = useCallback(
    async (file: File): Promise<string> => {
      if (!authUser) {
        throw new Error('You must be signed in to upload a profile picture.');
      }
      const { account, signedUrl } = await uploadProfileAvatar(authUser.id, file);
      setProfile(account);
      return signedUrl;
    },
    [authUser]
  );

  const resendVerificationEmail = useCallback(async () => {
    const email = authUser?.email || profile?.email;
    if (!email) return;
    await resendSupabaseVerificationEmail(email);
  }, [authUser?.email, profile?.email]);

  const refreshVerificationStatus = useCallback(async () => {
    if (!authUser) return false;
    const verified = await refreshSupabaseVerificationStatus();
    const supabase = getSupabaseClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) setAuthUser(data.user);
    return verified;
  }, [authUser]);

  const signOutUser = useCallback(async () => {
    await signOutSupabase();
    setPasswordRecoveryMode(false);
    setProfile(null);
    setAuthUser(null);
    setSchemaError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authUser,
      profile,
      authReady,
      schemaError,
      passwordRecoveryMode,
      sessionExpiredNotice,
      clearSessionNotice: () => setSessionExpiredNotice(null),
      refreshProfile,
      registerStudent,
      signInWithEmail,
      signInWithGoogle,
      sendPasswordReset,
      completePasswordRecovery,
      updateUserProfile,
      uploadAvatar,
      resendVerificationEmail,
      refreshVerificationStatus,
      signOutUser,
    }),
    [
      authUser,
      profile,
      authReady,
      schemaError,
      passwordRecoveryMode,
      sessionExpiredNotice,
      refreshProfile,
      registerStudent,
      signInWithEmail,
      signInWithGoogle,
      sendPasswordReset,
      completePasswordRecovery,
      updateUserProfile,
      uploadAvatar,
      resendVerificationEmail,
      refreshVerificationStatus,
      signOutUser,
    ]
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
