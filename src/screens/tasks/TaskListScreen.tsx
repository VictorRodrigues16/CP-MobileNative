import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Draggable,
  DraggableState,
  DropProvider,
  Droppable,
} from 'react-native-reanimated-dnd';
import { Header } from '../../components/Header';
import { TaskCard } from '../../components/TaskCard';
import { useTaskContext } from '../../context/TaskContext';
import { useTheme } from '../../context/ThemeContext';
import type { Task, TaskStatus } from '../../types/task';
import type { TaskStackScreenProps } from '../../types/navigation';

type Props = TaskStackScreenProps<'TaskList'>;

type AccentKey = 'warning' | 'info' | 'success';

interface ColumnConfig {
  status: TaskStatus;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: AccentKey;
  emptyHint: string;
}

const columns: ColumnConfig[] = [
  {
    status: 'pendente',
    title: 'Pendentes',
    icon: 'time-outline',
    accent: 'warning',
    emptyHint: 'Nada pendente.',
  },
  {
    status: 'em_andamento',
    title: 'Em andamento',
    icon: 'play-circle-outline',
    accent: 'info',
    emptyHint: 'Nenhuma em andamento.',
  },
  {
    status: 'concluida',
    title: 'Concluídas',
    icon: 'checkmark-circle-outline',
    accent: 'success',
    emptyHint: 'Nada concluído ainda.',
  },
];

type DateFilter = 'todas' | 'hoje' | 'semana' | 'mes';

const dateFilterOptions: { value: DateFilter; label: string }[] = [
  { value: 'todas', label: 'Todas datas' },
  { value: 'hoje', label: 'Hoje' },
  { value: 'semana', label: 'Esta semana' },
  { value: 'mes', label: 'Este mês' },
];

function matchesDateFilter(task: Task, filter: DateFilter): boolean {
  if (filter === 'todas') return true;
  const created = new Date(task.createdAt);
  const now = new Date();
  if (filter === 'hoje') {
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth() &&
      created.getDate() === now.getDate()
    );
  }
  if (filter === 'semana') {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return created >= weekAgo;
  }
  if (filter === 'mes') {
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth()
    );
  }
  return true;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const COLUMN_GAP = 10;
const COLUMN_WIDTH = Math.min(Math.max(SCREEN_WIDTH * 0.6, 220), 260);

interface DragPayload {
  taskId: string;
  fromStatus: TaskStatus;
}

export function TaskListScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { tasks, loading, refresh, updateTaskStatus } = useTaskContext();
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('todas');
  const [dateFilter, setDateFilter] = useState<DateFilter>('todas');

  const distinctCategories = useMemo<string[]>(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set);
  }, [tasks]);

  const filteredTasks = useMemo<Task[]>(
    () =>
      tasks.filter(
        (t) =>
          (categoryFilter === 'todas' || t.category === categoryFilter) &&
          matchesDateFilter(t, dateFilter),
      ),
    [tasks, categoryFilter, dateFilter],
  );

  const handleDrop = useCallback(
    async (payload: DragPayload, target: TaskStatus): Promise<void> => {
      if (payload.fromStatus === target) return;
      await updateTaskStatus(payload.taskId, target);
    },
    [updateTaskStatus],
  );

  const getColumnTasks = (status: TaskStatus): Task[] =>
    filteredTasks.filter((t) => t.status === status);

  const draggingFromStatus = useMemo<TaskStatus | null>(() => {
    if (!draggingTaskId) return null;
    const task = tasks.find((t) => t.id === draggingTaskId);
    return task?.status ?? null;
  }, [draggingTaskId, tasks]);

  const renderFilterChip = (
    label: string,
    active: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: active ? colors.primaryText : colors.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Header title="Minhas tarefas" />

      <View style={styles.filtersBlock}>
        <View style={styles.filterRow}>
          <Ionicons
            name="pricetag-outline"
            size={14}
            color={colors.textMuted}
          />
          <Text style={[styles.filterLabel, { color: colors.textMuted }]}>
            Categoria
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {renderFilterChip('Todas', categoryFilter === 'todas', () =>
            setCategoryFilter('todas'),
          )}
          {distinctCategories.map((cat) =>
            renderFilterChip(cat, categoryFilter === cat, () =>
              setCategoryFilter(cat),
            ),
          )}
        </ScrollView>

        <View style={[styles.filterRow, { marginTop: 6 }]}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={colors.textMuted}
          />
          <Text style={[styles.filterLabel, { color: colors.textMuted }]}>
            Período
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {dateFilterOptions.map((opt) =>
            renderFilterChip(opt.label, dateFilter === opt.value, () =>
              setDateFilter(opt.value),
            ),
          )}
        </ScrollView>
      </View>

      <View style={styles.hint}>
        <Ionicons
          name="information-circle-outline"
          size={14}
          color={colors.textMuted}
        />
        <Text style={[styles.hintText, { color: colors.textMuted }]}>
          Segure e arraste um cartão para outra coluna.
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <DropProvider>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.board}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={refresh}
                tintColor={colors.primary}
              />
            }
          >
            {columns.map((col) => {
              const columnTasks = getColumnTasks(col.status);
              const accent = colors[col.accent];
              const isSourceColumn = draggingFromStatus === col.status;
              return (
                <View
                  key={col.status}
                  style={[
                    styles.columnWrapper,
                    {
                      width: COLUMN_WIDTH,
                      zIndex: isSourceColumn ? 999 : 1,
                    },
                  ]}
                >
                  <Droppable<DragPayload>
                    droppableId={col.status}
                    onDrop={(payload) => handleDrop(payload, col.status)}
                    style={[
                      styles.column,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    activeStyle={{
                      borderColor: accent,
                      backgroundColor: accent + '15',
                    }}
                  >
                    <View
                      style={[
                        styles.columnHeader,
                        { borderBottomColor: colors.border },
                      ]}
                    >
                      <View style={styles.titleRow}>
                        <View
                          style={[styles.dot, { backgroundColor: accent }]}
                        />
                        <Ionicons name={col.icon} size={16} color={accent} />
                        <Text
                          style={[styles.columnTitle, { color: colors.text }]}
                        >
                          {col.title}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.countBadge,
                          { backgroundColor: accent + '22' },
                        ]}
                      >
                        <Text style={[styles.countText, { color: accent }]}>
                          {columnTasks.length}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.columnContent}>
                      {columnTasks.length === 0 ? (
                        <View style={styles.emptyMini}>
                          <Ionicons
                            name="document-outline"
                            size={32}
                            color={colors.textMuted}
                          />
                          <Text
                            style={[
                              styles.emptyText,
                              { color: colors.textMuted },
                            ]}
                          >
                            {col.emptyHint}
                          </Text>
                        </View>
                      ) : (
                        columnTasks.map((task) => {
                          const isDragging = draggingTaskId === task.id;
                          return (
                            <View
                              key={task.id}
                              style={[
                                styles.draggableWrapper,
                                {
                                  zIndex: isDragging ? 9999 : 1,
                                  elevation: isDragging ? 16 : 0,
                                },
                              ]}
                            >
                              <Draggable<DragPayload>
                                draggableId={task.id}
                                data={{
                                  taskId: task.id,
                                  fromStatus: col.status,
                                }}
                                onStateChange={(state) => {
                                  if (state === DraggableState.DRAGGING) {
                                    setDraggingTaskId(task.id);
                                  } else {
                                    setDraggingTaskId((curr) =>
                                      curr === task.id ? null : curr,
                                    );
                                  }
                                }}
                              >
                                <TaskCard task={task} rightSlotWidth={42} />
                              </Draggable>

                              <Pressable
                                onPress={() =>
                                  navigation.navigate('TaskDetail', {
                                    taskId: task.id,
                                  })
                                }
                                hitSlop={8}
                                style={({ pressed }) => [
                                  styles.eyeOverlay,
                                  {
                                    backgroundColor: colors.primary + '15',
                                    borderColor: colors.primary + '40',
                                    opacity: pressed ? 0.6 : 1,
                                  },
                                ]}
                              >
                                <Ionicons
                                  name="eye-outline"
                                  size={18}
                                  color={colors.primary}
                                />
                              </Pressable>
                            </View>
                          );
                        })
                      )}
                    </View>
                  </Droppable>
                </View>
              );
            })}
          </ScrollView>
        </DropProvider>
      )}

      <Pressable
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('TaskForm', {})}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersBlock: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipsRow: {
    gap: 6,
    paddingVertical: 4,
    paddingRight: 16,
  },
  chip: {
    paddingHorizontal: 12,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 6,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 4,
  },
  hintText: {
    fontSize: 12,
  },
  board: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 100,
    flexGrow: 1,
  },
  columnWrapper: {
    marginRight: COLUMN_GAP,
    flexShrink: 0,
  },
  column: {
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 360,
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  columnTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    minWidth: 26,
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    fontWeight: '800',
  },
  columnContent: {
    padding: 12,
    flexGrow: 1,
  },
  draggableWrapper: {
    marginBottom: 8,
    position: 'relative',
  },
  eyeOverlay: {
    position: 'absolute',
    top: 22,
    right: 22,
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  emptyMini: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyText: {
    fontSize: 12,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
});
