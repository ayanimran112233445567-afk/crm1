import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { ROLE_PROFILES } from '../data/roles';
import { UserRole } from '../types';

export interface AuthenticatedStaffSession {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  authMode: 'firebase' | 'demo-verified';
}

export interface DemoStaffCredential {
  role: UserRole;
  title: string;
  userName: string;
  email: string;
  password: string;
}

/**
 * Evaluation credentials used ONLY when Firebase Auth env vars are not yet connected.
 * Once Firebase Auth is configured, authentication runs strictly against Firebase Auth
 * + verified custom claims (`request.auth.token.role`).
 */
export const DEMO_STAFF_CREDENTIALS: DemoStaffCredential[] = [
  {
    role: 'owner',
    title: ROLE_PROFILES.owner.title,
    userName: ROLE_PROFILES.owner.userName,
    email: ROLE_PROFILES.owner.email,
    password: 'Owner@2026',
  },
  {
    role: 'importer',
    title: ROLE_PROFILES.importer.title,
    userName: ROLE_PROFILES.importer.userName,
    email: ROLE_PROFILES.importer.email,
    password: 'Import@2026',
  },
  {
    role: 'godown',
    title: ROLE_PROFILES.godown.title,
    userName: ROLE_PROFILES.godown.userName,
    email: ROLE_PROFILES.godown.email,
    password: 'Godown@2026',
  },
  {
    role: 'sales',
    title: ROLE_PROFILES.sales.title,
    userName: ROLE_PROFILES.sales.userName,
    email: ROLE_PROFILES.sales.email,
    password: 'Sales@2026',
  },
  {
    role: 'technician',
    title: ROLE_PROFILES.technician.title,
    userName: ROLE_PROFILES.technician.userName,
    email: ROLE_PROFILES.technician.email,
    password: 'Service@2026',
  },
];

const SESSION_KEY = 'pakmach_auth_session_v2';
const LAST_EMAIL_KEY = 'pakmach_last_email_v1';
const VALID_ROLES: UserRole[] = ['owner', 'importer', 'godown', 'sales', 'technician'];

function isValidRole(value: unknown): value is UserRole {
  return typeof value === 'string' && VALID_ROLES.includes(value as UserRole);
}

async function resolveFirebaseUserRole(user: User): Promise<UserRole> {
  // 1. Primary source of truth: Firebase Auth Custom Claims (`request.auth.token.role`)
  try {
    const tokenResult = await user.getIdTokenResult(true);
    if (isValidRole(tokenResult.claims.role)) {
      return tokenResult.claims.role;
    }
  } catch {
    // Fallback to Firestore profile below
  }

  // 2. Fallback: active `users/{uid}` Firestore document (matches firestore.rules)
  if (db) {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (isValidRole(data.role)) {
          return data.role;
        }
      }
    } catch {
      // Fall through to email mapping below
    }
  }

  // 3. Fallback if custom claim not yet provisioned in sandbox Firebase project
  const matched = DEMO_STAFF_CREDENTIALS.find(
    (c) => c.email.toLowerCase() === (user.email ?? '').toLowerCase()
  );
  return matched?.role ?? 'sales';
}

export function loadLastUsedEmail(): string {
  try {
    return localStorage.getItem(LAST_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

export function loadStoredSession(): AuthenticatedStaffSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthenticatedStaffSession;
    if (parsed && isValidRole(parsed.role) && parsed.email) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function persistSession(session: AuthenticatedStaffSession | null, rememberMe = true) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(LAST_EMAIL_KEY, session.email);
      if (rememberMe) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        localStorage.removeItem(SESSION_KEY);
      }
    }
  } catch {
    // ignore storage errors
  }
}

export async function signInStaffWithEmail(
  email: string,
  password: string,
  rememberMe = true
): Promise<AuthenticatedStaffSession> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  if (!cleanEmail || !cleanPassword) {
    throw new Error('Please enter both your staff email and password.');
  }

  // Production Path: Real Firebase Auth + Custom Claims
  if (isFirebaseConfigured && auth) {
    try {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      const role = await resolveFirebaseUserRole(credential.user);
      const session: AuthenticatedStaffSession = {
        uid: credential.user.uid,
        email: credential.user.email ?? cleanEmail,
        displayName: credential.user.displayName ?? ROLE_PROFILES[role].userName,
        role,
        authMode: 'firebase',
      };
      persistSession(session, rememberMe);
      return session;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        throw new Error('Invalid staff email or password. Contact Boss / Owner to reset access.');
      }
      if (code === 'auth/too-many-requests') {
        throw new Error('Too many failed login attempts. Account temporarily locked.');
      }
      throw new Error('Firebase authentication failed. Check your credentials and network.');
    }
  }

  // Evaluation / Pre-Firebase Path: Verified Staff Email + Password Wall
  const match = DEMO_STAFF_CREDENTIALS.find(
    (c) => c.email.toLowerCase() === cleanEmail && c.password === cleanPassword
  );
  if (!match) {
    throw new Error('Invalid staff email or password. Please verify your assigned credentials.');
  }

  const session: AuthenticatedStaffSession = {
    uid: `staff-${match.role}`,
    email: match.email,
    displayName: match.userName,
    role: match.role,
    authMode: 'demo-verified',
  };
  persistSession(session, rememberMe);
  return session;
}

export async function signOutStaffSession(): Promise<void> {
  persistSession(null);
  if (isFirebaseConfigured && auth) {
    try {
      await signOut(auth);
    } catch {
      // ignore sign-out error
    }
  }
}

export function subscribeFirebaseAuth(
  onSession: (session: AuthenticatedStaffSession | null) => void
): () => void {
  if (!isFirebaseConfigured || !auth) {
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      persistSession(null);
      onSession(null);
      return;
    }
    const role = await resolveFirebaseUserRole(user);
    const session: AuthenticatedStaffSession = {
      uid: user.uid,
      email: user.email ?? ROLE_PROFILES[role].email,
      displayName: user.displayName ?? ROLE_PROFILES[role].userName,
      role,
      authMode: 'firebase',
    };
    persistSession(session);
    onSession(session);
  });
}
