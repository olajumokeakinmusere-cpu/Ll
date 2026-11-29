/**
 * LinguaLearn Supabase Authentication Service
 * -----------------------------------------------------------------------------
 * Connects to Supabase Auth and `public.profiles` defined in /supabase/schema.sql.
 * Never grants elevated roles from client code; relies on server triggers and RPCs.
 */

import { AuthError, createClient, Session, User } from '@supabase/supabase-js';
import { LevelId, UserAccount, UserRole } from '../types/learning';
import { getSupabaseClient } from './supabase';

export type SupabaseAccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

export interface SupabaseUserAccount extends Omit<UserAccount, 'status'> {
  status: SupabaseAccountStatus;
  authUserId: string | null;
  deactivatedAt: string | null;
}

export interface ProfileRow {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  email: string;
  role: UserRole;
  status: SupabaseAccountStatus;
  learning_level: LevelId;
  bio: string;
  avatar_url: string;
  avatar_path: string | null;
  badges: string[];
  completed_lesson_ids: string[];
  deactivated_at: string | null;
  created_at: string;
  updated_at: string;
}

export const PROFILE_AVATARS_BUCKET = 'profile-avatars';

const SESSION_TIMESTAMP_KEY = 'lingualearn_session_active_at';
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/[\s<>"'`\\]/.test(trimmed);
  }
  return isSafeHttpUrl(trimmed);
}

export function mapProfileRowToAccount(row: ProfileRow): SupabaseUserAccount {
  return {
    uid: row.id,
    authUserId: row.auth_user_id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    status: row.status,
    learningLevel: row.learning_level,
    bio: row.bio || '',
    avatarUrl: row.avatar_url || '',
    avatarPath: row.avatar_path ?? null,
    badges: Array.isArray(row.badges) ? row.badges : [],
    completedLessonIds: Array.isArray(row.completed_lesson_ids)
      ? row.completed_lesson_ids
      : [],
    deactivatedAt: row.deactivated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function isSupabaseSchemaMissingError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String((error as { code?: unknown }).code || '') : '';
  const message =
    'message' in error
      ? String((error as { message?: unknown }).message || '').toLowerCase()
      : '';

  return (
    code === 'PGRST205' ||
    code === 'PGRST202' ||
    code === '42P01' ||
    code === '42883' ||
    message.includes('schema cache') ||
    message.includes('does not exist') ||
    message.includes('bucket not found')
  );
}

export function formatSupabaseAuthError(error: unknown): string {
  if (!error) {
    return 'Authentication could not be completed. Please try again.';
  }

  if (isSupabaseSchemaMissingError(error)) {
    return 'Database tables are awaiting setup. Please run supabase/schema.sql in your Supabase SQL Editor first.';
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && 'message' in error
      ? String((error as { message?: unknown }).message)
      : String(error);

  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  const lower = message.toLowerCase();

  if (code === 'user_already_exists' || lower.includes('already registered')) {
    return 'An account with this email address already exists. Please sign in instead.';
  }
  if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please verify your credentials or reset your password.';
  }
  if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return 'Please verify your email address using the confirmation link sent to your inbox before signing in.';
  }
  if (code === 'weak_password' || lower.includes('password should be at least')) {
    return 'Password should be at least 6 characters long.';
  }
  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit') {
    return 'Too many attempts. Please wait a few moments before trying again.';
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'Google Sign-In is not yet enabled in your Supabase Authentication settings. Please sign in with email and password or enable Google OAuth in Supabase.';
  }
  if (error instanceof AuthError && error.message) {
    return error.message;
  }

  return message || 'Authentication could not be completed. Please try again.';
}

export function touchSupabaseSessionActivity(): void {
  try {
    localStorage.setItem(SESSION_TIMESTAMP_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota or private mode issues
  }
}

export function isSupabaseSessionStale(): boolean {
  try {
    const raw = localStorage.getItem(SESSION_TIMESTAMP_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) > SESSION_MAX_AGE_MS;
  } catch {
    return false;
  }
}

export function clearSupabaseSessionActivity(): void {
  try {
    localStorage.removeItem(SESSION_TIMESTAMP_KEY);
  } catch {
    // Ignore storage issues
  }
}

export async function fetchProfileById(userId: string): Promise<SupabaseUserAccount | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, auth_user_id, full_name, email, role, status, learning_level, bio, avatar_url, avatar_path, badges, completed_lesson_ids, deactivated_at, created_at, updated_at'
    )
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return mapProfileRowToAccount(data as ProfileRow);
}

/**
 * Registers a new Student account.
 * Note: public.handle_new_user() trigger always provisions role='STUDENT' and status='ACTIVE'.
 * Email/role elevation is never accepted from client signup metadata.
 */
export async function registerStudentWithSupabase(params: {
  fullName: string;
  email: string;
  password: string;
  learningLevel: LevelId;
}): Promise<{
  account: SupabaseUserAccount | null;
  user: User | null;
  session: Session | null;
  requiresEmailConfirmation: boolean;
}> {
  const supabase = getSupabaseClient();
  const cleanName = params.fullName.trim();
  const cleanEmail = params.email.trim().toLowerCase();

  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/` : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password: params.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        full_name: cleanName,
        learning_level: params.learningLevel,
      },
    },
  });

  if (error) {
    throw error;
  }

  // If email confirmation is required, data.session will be null until verified.
  if (!data.session || !data.user) {
    return {
      account: null,
      user: data.user,
      session: null,
      requiresEmailConfirmation: true,
    };
  }

  touchSupabaseSessionActivity();

  // Wait briefly / fetch profile created by on_auth_user_created trigger
  const account = await fetchProfileById(data.user.id);
  return {
    account,
    user: data.user,
    session: data.session,
    requiresEmailConfirmation: false,
  };
}

/**
 * Signs in an existing user via email & password and enforces portal & account status rules.
 */
export async function signInWithSupabaseEmail(
  email: string,
  password: string,
  requiredPortal?: 'student' | 'staff'
): Promise<SupabaseUserAccount> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw error;
  }
  if (!data.user) {
    throw new Error('Authentication did not return a user session.');
  }

  touchSupabaseSessionActivity();

  const account = await fetchProfileById(data.user.id);
  if (!account) {
    await supabase.auth.signOut();
    throw new Error(
      'Your user profile could not be loaded. Please contact an administrator.'
    );
  }

  if (account.status === 'SUSPENDED' || account.status === 'DEACTIVATED') {
    await supabase.auth.signOut();
    clearSupabaseSessionActivity();
    throw new Error(
      account.status === 'DEACTIVATED'
        ? 'This account has been deactivated. Please contact an administrator.'
        : 'This account has been suspended by an administrator. Please contact support for assistance.'
    );
  }

  if (requiredPortal === 'staff' && account.role === 'STUDENT') {
    await supabase.auth.signOut();
    clearSupabaseSessionActivity();
    throw new Error(
      'Access denied: This account is registered as a Student. Please use the standard Student Sign In page.'
    );
  }

  return account;
}

/**
 * Initiates Google OAuth login via Supabase Auth.
 * Requires Google OAuth provider & Redirect URLs to be enabled in Supabase Dashboard.
 */
export async function signInWithSupabaseGoogle(
  preferredLevel: LevelId = 'beginner',
  requiredPortal: 'student' | 'staff' = 'student'
): Promise<void> {
  const supabase = getSupabaseClient();
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/` : undefined;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    throw error;
  }
}

export async function sendSupabasePasswordReset(email: string): Promise<void> {
  const supabase = getSupabaseClient();
  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?auth_action=recovery`
      : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo,
  });

  if (error) {
    throw error;
  }
}

export async function updateSupabasePassword(newPassword: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) {
    throw error;
  }
}

/**
 * Updates only the self-editable profile fields allowed by guard_profile_update():
 * full_name, learning_level, bio, avatar_url, and avatar_path.
 */
export async function updateSupabaseUserProfile(
  userId: string,
  updates: {
    fullName: string;
    learningLevel: LevelId;
    bio?: string;
    avatarUrl?: string;
    avatarPath?: string | null;
  }
): Promise<SupabaseUserAccount> {
  const supabase = getSupabaseClient();
  const trimmedName = updates.fullName.trim();
  if (trimmedName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  if (updates.avatarUrl !== undefined && !isSafeHttpUrl(updates.avatarUrl)) {
    throw new Error('Avatar URL must use http:// or https://.');
  }

  const trimmedBio = (updates.bio ?? '').trim().slice(0, 400);

  const { error: authMetaError } = await supabase.auth.updateUser({
    data: {
      full_name: trimmedName,
      learning_level: updates.learningLevel,
    },
  });
  if (authMetaError) {
    throw authMetaError;
  }

  const updatePayload: Record<string, unknown> = {
    full_name: trimmedName,
    learning_level: updates.learningLevel,
    bio: trimmedBio,
  };
  if (updates.avatarUrl !== undefined) {
    updatePayload.avatar_url = updates.avatarUrl.trim();
  }
  if (updates.avatarPath !== undefined) {
    updatePayload.avatar_path = updates.avatarPath;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updatePayload)
    .eq('id', userId)
    .select(
      'id, auth_user_id, full_name, email, role, status, learning_level, bio, avatar_url, avatar_path, badges, completed_lesson_ids, deactivated_at, created_at, updated_at'
    )
    .single();

  if (error) {
    throw error;
  }

  return mapProfileRowToAccount(data as ProfileRow);
}

export async function uploadProfileAvatar(
  userId: string,
  file: File
): Promise<{ account: SupabaseUserAccount; signedUrl: string }> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Profile picture must be a PNG, JPEG, or WebP image.');
  }
  if (file.size <= 0 || file.size > 2 * 1024 * 1024) {
    throw new Error('Profile picture must be under 2 MB.');
  }

  const supabase = getSupabaseClient();
  const ext =
    file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const avatarPath = `${userId}/avatar_${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PROFILE_AVATARS_BUCKET)
    .upload(avatarPath, file, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data, error: updateError } = await supabase
    .from('profiles')
    .update({
      avatar_path: avatarPath,
      avatar_url: '',
    })
    .eq('id', userId)
    .select(
      'id, auth_user_id, full_name, email, role, status, learning_level, bio, avatar_url, avatar_path, badges, completed_lesson_ids, deactivated_at, created_at, updated_at'
    )
    .single();

  if (updateError) {
    await supabase.storage.from(PROFILE_AVATARS_BUCKET).remove([avatarPath]).catch(() => {});
    throw updateError;
  }

  const { data: signedData } = await supabase.storage
    .from(PROFILE_AVATARS_BUCKET)
    .createSignedUrl(avatarPath, 3600);

  return {
    account: mapProfileRowToAccount(data as ProfileRow),
    signedUrl: signedData?.signedUrl || '',
  };
}

export async function resolveProfileAvatarUrl(
  avatarPath?: string | null,
  avatarUrl?: string
): Promise<string | null> {
  if (avatarPath) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.storage
        .from(PROFILE_AVATARS_BUCKET)
        .createSignedUrl(avatarPath, 3600);
      if (!error && data?.signedUrl) {
        return data.signedUrl;
      }
    } catch {
      // Fall back to avatarUrl if storage bucket is not ready
    }
  }
  if (avatarUrl && isSafeHttpUrl(avatarUrl)) {
    return avatarUrl;
  }
  return null;
}

export async function resendSupabaseVerificationEmail(email: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
  });
  if (error) {
    throw error;
  }
}

export async function refreshSupabaseVerificationStatus(): Promise<boolean> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw error;
  }
  return Boolean(data.user?.email_confirmed_at);
}

export async function signOutSupabase(): Promise<void> {
  clearSupabaseSessionActivity();
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

/**
 * Subscribes to Supabase auth state changes without modifying active AuthContext.
 */
export function subscribeSupabaseAuthState(
  callback: (event: string, session: Session | null) => void
): () => void {
  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return () => data.subscription.unsubscribe();
}

/**
 * Allows an active signed-in Administrator to provision a new account without
 * signing out of their own Admin session:
 * 1. Uses an isolated ephemeral Supabase client (persistSession: false) with the
 *    public publishable key to create the auth user (provisioned as STUDENT by trigger).
 * 2. Uses the active Administrator's authenticated client to call
 *    admin_set_user_role_and_status RPC if role !== 'STUDENT'.
 */
export async function adminProvisionSupabaseAccount(params: {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  learningLevel: LevelId;
}): Promise<string> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
  const supabasePublishableKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || '';

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error('Supabase environment variables are not configured.');
  }

  const adminClient = getSupabaseClient();
  const ephemeralClient = createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const cleanName = params.fullName.trim();
  const cleanEmail = params.email.trim().toLowerCase();

  const { data, error } = await ephemeralClient.auth.signUp({
    email: cleanEmail,
    password: params.password,
    options: {
      data: {
        full_name: cleanName,
        learning_level: params.learningLevel,
      },
    },
  });

  if (error) {
    throw error;
  }
  if (!data.user?.id) {
    throw new Error('Account creation did not return a user ID.');
  }

  const newUserId = data.user.id;

  if (params.role !== 'STUDENT') {
    const { error: roleError } = await adminClient.rpc(
      'admin_set_user_role_and_status',
      {
        p_target_user_id: newUserId,
        p_role: params.role,
        p_status: 'ACTIVE',
      }
    );
    if (roleError) {
      throw roleError;
    }
  }

  return newUserId;
}
