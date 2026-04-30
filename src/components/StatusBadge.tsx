import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { TaskPriority, TaskStatus } from '../types/task';
import { useTheme } from '../context/ThemeContext';

interface StatusBadgeProps {
  status?: TaskStatus;
  priority?: TaskPriority;
}

const statusLabel: Record<TaskStatus, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
};

const priorityLabel: Record<TaskPriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};

export function StatusBadge({ status, priority }: StatusBadgeProps) {
  const { colors } = useTheme();

  let bg = colors.surfaceAlt;
  let fg = colors.text;
  let label = '';

  if (status) {
    label = statusLabel[status];
    if (status === 'pendente') {
      bg = colors.warning;
      fg = '#FFFFFF';
    } else if (status === 'em_andamento') {
      bg = colors.info;
      fg = '#FFFFFF';
    } else {
      bg = colors.success;
      fg = '#FFFFFF';
    }
  } else if (priority) {
    label = priorityLabel[priority];
    if (priority === 'alta') {
      bg = colors.danger;
      fg = '#FFFFFF';
    } else if (priority === 'media') {
      bg = colors.warning;
      fg = '#FFFFFF';
    } else {
      bg = colors.surfaceAlt;
      fg = colors.text;
    }
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
