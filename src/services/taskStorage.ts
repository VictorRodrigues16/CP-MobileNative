import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Task } from '../types/task';
import type { AuthUser, UserTreatment } from '../types/user';

const TASKS_KEY = '@taskflow:tasks';
const AUTH_KEY = '@taskflow:auth';
const THEME_KEY = '@taskflow:theme';
const TREATMENT_KEY = '@taskflow:treatment';

export type ThemeMode = 'light' | 'dark';

export async function getTasks(): Promise<Task[]> {
  const json = await AsyncStorage.getItem(TASKS_KEY);
  if (!json) return [];
  try {
    const parsed = JSON.parse(json) as Task[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export async function clearTasks(): Promise<void> {
  await AsyncStorage.removeItem(TASKS_KEY);
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const json = await AsyncStorage.getItem(AUTH_KEY);
  if (!json) return null;
  try {
    return JSON.parse(json) as AuthUser;
  } catch {
    return null;
  }
}

export async function saveAuthUser(user: AuthUser): Promise<void> {
  await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export async function clearAuthUser(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_KEY);
}

export async function getTheme(): Promise<ThemeMode | null> {
  const value = await AsyncStorage.getItem(THEME_KEY);
  if (value === 'light' || value === 'dark') return value;
  return null;
}

export async function saveTheme(theme: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_KEY, theme);
}

export async function getTreatment(): Promise<UserTreatment | null> {
  const value = await AsyncStorage.getItem(TREATMENT_KEY);
  if (value === 'Sr.' || value === 'Sra.' || value === 'Srta.') return value;
  return null;
}

export async function saveTreatment(treatment: UserTreatment): Promise<void> {
  await AsyncStorage.setItem(TREATMENT_KEY, treatment);
}

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove([TASKS_KEY, AUTH_KEY, THEME_KEY, TREATMENT_KEY]);
}
