import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Task } from '../types/task';
import { useTheme } from '../context/ThemeContext';
import { StatusBadge } from './StatusBadge';

interface TaskCardProps {
  task: Task;
  /** Espaço reservado no topo direito do card (para overlays externos como botão de detalhes) */
  rightSlotWidth?: number;
}

export function TaskCard({ task, rightSlotWidth = 0 }: TaskCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name={
              (task.categoryIcon in Ionicons.glyphMap
                ? task.categoryIcon
                : 'folder-outline') as keyof typeof Ionicons.glyphMap
            }
            size={22}
            color={colors.primary}
          />
        </View>
        <View
          style={[styles.titleArea, { paddingRight: rightSlotWidth }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.text }]}
          >
            {task.title}
          </Text>
          <Text style={[styles.category, { color: colors.textMuted }]}>
            {task.category}
          </Text>
        </View>
      </View>

      {task.description ? (
        <Text
          numberOfLines={2}
          style={[styles.description, { color: colors.textMuted }]}
        >
          {task.description}
        </Text>
      ) : null}

      <View style={styles.badges}>
        <StatusBadge status={task.status} />
        <StatusBadge priority={task.priority} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleArea: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  category: {
    fontSize: 12,
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
});
