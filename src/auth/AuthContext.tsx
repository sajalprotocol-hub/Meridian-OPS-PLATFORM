import { createContext, useContext, useEffect, useState } from 'react';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@supabase/supabase-js';
import type { ReactNode } from 'react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// The database connection is provisioned per-project; the preview may not have
// the values yet. Build the client lazily so a missing connection degrades to
// a visible "not connected" state instead of crashing the whole app.
export const isDbConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isDbConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const NOT_CONNECTED = 'The database connection is not active yet. Open the database settings in Bolt and connect a database to enable accounts.';

interface AuthState {
  session: Session | null;
  loading: boolean;
  configured: boolean;
  /** True when the user is on the sample-data tour (no account required). */
  demoMode: boolean;
  enterDemo: () => void;
  exitDemo: () => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

function friendlyError(message: string): string {
  if (message.includes('Invalid login credentials')) return 'Incorrect email or password.';
  if (message.includes('User already registered')) return 'An account with this email already exists. Try signing in.';
  if (message.includes('Password should be at least')) return 'Password must be at least 6 characters.';
  if (message.includes('valid email')) return 'Please enter a valid email address.';
  if (message.includes('Email not confirmed')) return 'Please confirm your email first, then sign in.';
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isDbConfigured);
  const [demoMode, setDemoMode] = useState(() => localStorage.getItem('meridian:demo') === 'true');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!supabase) return { error: NOT_CONNECTED };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? friendlyError(error.message) : null };
  };

  const signUp = async (email: string, password: string) => {
    if (!supabase) return { error: NOT_CONNECTED, needsConfirmation: false };
    const { data, error } = await supabase.auth.signUp({ email, password });
    return {
      error: error ? friendlyError(error.message) : null,
      needsConfirmation: !error && data.session === null,
    };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const enterDemo = () => {
    localStorage.setItem('meridian:demo', 'true');
    setDemoMode(true);
  };
  const exitDemo = () => {
    localStorage.removeItem('meridian:demo');
    setDemoMode(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        configured: isDbConfigured,
        demoMode,
        enterDemo,
        exitDemo,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
