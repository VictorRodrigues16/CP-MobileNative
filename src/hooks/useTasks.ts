import { useMemo, useState } from 'react';
import type { Task, TaskFilter } from '../types/task';
import { useTaskContext } from '../context/TaskContext';

interface UseTasksResult {
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  tasks: Task[];
  filtered: Task[];
  pendingCount: number;
  doingCount: number;
  doneCount: number;
  loading: boolean;
  refresh: () => Promise<void>;
}

export function useTasks(): UseTasksResult {
  const { tasks, loading, refresh } = useTaskContext();
  const [filter, setFilter] = useState<TaskFilter>('todas');

  const filtered = useMemo<Task[]>(() => {
    if (filter === 'todas') return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  const pendingCount = useMemo<number>(
    () => tasks.filter((t) => t.status === 'pendente').length,
    [tasks],
  );
  const doingCount = useMemo<number>(
    () => tasks.filter((t) => t.status === 'em_andamento').length,
    [tasks],
  );
  const doneCount = useMemo<number>(
    () => tasks.filter((t) => t.status === 'concluida').length,
    [tasks],
  );

  return {
    filter,
    setFilter,
    tasks,
    filtered,
    pendingCount,
    doingCount,
    doneCount,
    loading,
    refresh,
  };
}
