import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthUser, User, UserTreatment } from '../types/user';
import {
  clearAll,
  getAuthUser,
  getTreatment,
  saveAuthUser,
  saveTreatment,
} from '../services/taskStorage';

const users: User[] = [
  {
    id: 1,
    username: 'admin',
    password: '123',
    role: 'admin',
    name: 'Administrador',
  },
  {
    id: 2,
    username: 'user',
    password: '123',
    role: 'user',
    name: 'Usuário Comum',
  },
];

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  treatment: UserTreatment;
  signIn: (username: string, password: string) => Promise<AuthUser | null>;
  signOut: () => Promise<void>;
  setTreatment: (value: UserTreatment) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [treatment, setTreatmentState] = useState<UserTreatment>('Sr.');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const bootstrap = async (): Promise<void> => {
      try {
        const stored = await getAuthUser();
        if (stored) setUser(stored);
        const storedTreatment = await getTreatment();
        if (storedTreatment) setTreatmentState(storedTreatment);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const signIn = useCallback(
    async (username: string, password: string): Promise<AuthUser | null> => {
      const found = users.find(
        (u) => u.username === username && u.password === password,
      );
      if (!found) return null;
      const authUser: AuthUser = {
        id: found.id,
        username: found.username,
        role: found.role,
        name: found.name,
      };
      await saveAuthUser(authUser);
      setUser(authUser);
      return authUser;
    },
    [],
  );

  const signOut = useCallback(async (): Promise<void> => {
    await clearAll();
    setUser(null);
    setTreatmentState('Sr.');
  }, []);

  const setTreatment = useCallback(
    async (value: UserTreatment): Promise<void> => {
      await saveTreatment(value);
      setTreatmentState(value);
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, treatment, signIn, signOut, setTreatment }),
    [user, loading, treatment, signIn, signOut, setTreatment],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return ctx;
}
