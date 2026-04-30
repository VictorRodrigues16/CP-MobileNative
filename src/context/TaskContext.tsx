import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Task, TaskInput, TaskStatus } from '../types/task';
import { getTasks, saveTasks } from '../services/taskStorage';
import { generateId } from '../utils/generateId';
import { nowIso } from '../utils/formatDate';

interface TaskContextValue {
  tasks: Task[];
  loading: boolean;
  refresh: () => Promise<void>;
  addTask: (input: TaskInput) => Promise<Task>;
  updateTask: (id: string, input: TaskInput) => Promise<Task | null>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<void>;
  getTaskById: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

interface TaskProviderProps {
  children: ReactNode;
}

export function TaskProvider({ children }: TaskProviderProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const stored = await getTasks();
      setTasks(stored);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const persist = useCallback(async (next: Task[]): Promise<void> => {
    await saveTasks(next);
    setTasks(next);
  }, []);

  const addTask = useCallback(
    async (input: TaskInput): Promise<Task> => {
      const now = nowIso();
      const task: Task = {
        id: generateId(),
        title: input.title.trim(),
        description: input.description.trim(),
        status: input.status,
        priority: input.priority,
        category: input.category,
        categoryIcon: input.categoryIcon,
        createdAt: now,
        updatedAt: now,
      };
      const next = [task, ...tasks];
      await persist(next);
      return task;
    },
    [tasks, persist],
  );

  const updateTask = useCallback(
    async (id: string, input: TaskInput): Promise<Task | null> => {
      const existing = tasks.find((t) => t.id === id);
      if (!existing) return null;
      const updated: Task = {
        ...existing,
        title: input.title.trim(),
        description: input.description.trim(),
        status: input.status,
        priority: input.priority,
        category: input.category,
        categoryIcon: input.categoryIcon,
        updatedAt: nowIso(),
      };
      const next = tasks.map((t) => (t.id === id ? updated : t));
      await persist(next);
      return updated;
    },
    [tasks, persist],
  );

  const updateTaskStatus = useCallback(
    async (id: string, status: TaskStatus): Promise<Task | null> => {
      const existing = tasks.find((t) => t.id === id);
      if (!existing) return null;
      if (existing.status === status) return existing;
      const updated: Task = {
        ...existing,
        status,
        updatedAt: nowIso(),
      };
      const next = tasks.map((t) => (t.id === id ? updated : t));
      await persist(next);
      return updated;
    },
    [tasks, persist],
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      const next = tasks.filter((t) => t.id !== id);
      await persist(next);
    },
    [tasks, persist],
  );

  const getTaskById = useCallback(
    (id: string): Task | undefined => tasks.find((t) => t.id === id),
    [tasks],
  );

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      loading,
      refresh,
      addTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      getTaskById,
    }),
    [
      tasks,
      loading,
      refresh,
      addTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      getTaskById,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTaskContext(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTaskContext deve ser usado dentro de um TaskProvider');
  }
  return ctx;
}
