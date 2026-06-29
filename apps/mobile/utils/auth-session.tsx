import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authClient } from './auth-client';

type BetterAuthSession = NonNullable<ReturnType<typeof authClient.useSession>['data']>;

interface AuthSessionContextValue {
  session: BetterAuthSession | null;
  isPending: boolean;
  markSignedIn: () => void;
  clearLocalSession: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const betterAuthSession = authClient.useSession();
  const [forcedSignedOut, setForcedSignedOut] = useState(false);
  const markSignedIn = useCallback(() => setForcedSignedOut(false), []);
  const clearLocalSession = useCallback(async () => {
    setForcedSignedOut(true);
    await Promise.all([
      SecureStore.setItemAsync('import-export_cookie', '{}'),
      SecureStore.setItemAsync('import-export_session_data', '{}'),
    ]);
  }, []);

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      session: forcedSignedOut ? null : (betterAuthSession.data ?? null),
      isPending: forcedSignedOut ? false : betterAuthSession.isPending,
      markSignedIn,
      clearLocalSession,
    }),
    [
      betterAuthSession.data,
      betterAuthSession.isPending,
      clearLocalSession,
      forcedSignedOut,
      markSignedIn,
    ],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider.');
  }
  return context;
}
