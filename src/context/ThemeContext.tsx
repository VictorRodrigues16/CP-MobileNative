import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getTheme, saveTheme, type ThemeMode } from '../services/taskStorage';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  danger: string;
  success: string;
  warning: string;
  info: string;
  inputBg: string;
  shadow: string;
}

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
}

const lightColors: ThemeColors = {
  background: '#F5F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F7',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  primary: '#3B82F6',
  primaryText: '#FFFFFF',
  danger: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#0EA5E9',
  inputBg: '#FFFFFF',
  shadow: '#000000',
};

const darkColors: ThemeColors = {
  background: '#0B1220',
  surface: '#111A2E',
  surfaceAlt: '#1B2540',
  border: '#27324A',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  primary: '#60A5FA',
  primaryText: '#0B1220',
  danger: '#F87171',
  success: '#34D399',
  warning: '#FBBF24',
  info: '#38BDF8',
  inputBg: '#172037',
  shadow: '#000000',
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>('light');

  useEffect(() => {
    const bootstrap = async (): Promise<void> => {
      const stored = await getTheme();
      if (stored) setModeState(stored);
    };
    bootstrap();
  }, []);

  const setMode = useCallback(async (next: ThemeMode): Promise<void> => {
    await saveTheme(next);
    setModeState(next);
  }, []);

  const toggleTheme = useCallback(async (): Promise<void> => {
    const next: ThemeMode = mode === 'light' ? 'dark' : 'light';
    await setMode(next);
  }, [mode, setMode]);

  const colors = mode === 'light' ? lightColors : darkColors;

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, colors, toggleTheme, setMode }),
    [mode, colors, toggleTheme, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme deve ser usado dentro de um ThemeProvider');
  }
  return ctx;
}
