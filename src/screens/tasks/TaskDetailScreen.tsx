import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { CustomButton } from '../../components/CustomButton';
import { StatusBadge } from '../../components/StatusBadge';
import { useTaskContext } from '../../context/TaskContext';
import { useTheme } from '../../context/ThemeContext';
import { formatDate } from '../../utils/formatDate';
import type { TaskStackScreenProps } from '../../types/navigation';

type Props = TaskStackScreenProps<'TaskDetail'>;

export function TaskDetailScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const { getTaskById, deleteTask } = useTaskContext();
  const [deleting, setDeleting] = useState<boolean>(false);

  const task = getTaskById(route.params.taskId);

  if (!task) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <Header
          title="Tarefa não encontrada"
          showBack
          onBack={() => navigation.goBack()}
        />
        <View style={styles.notFound}>
          <Ionicons
            name="alert-circle-outline"
            size={56}
            color={colors.textMuted}
          />
          <Text style={[styles.notFoundText, { color: colors.textMuted }]}>
            Esta tarefa não existe mais.
          </Text>
          <CustomButton
            title="Voltar"
            variant="secondary"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    );
  }

  const performDelete = async (): Promise<void> => {
    setDeleting(true);
    try {
      await deleteTask(task.id);
      navigation.goBack();
    } finally {
      setDeleting(false);
    }
  };

  const handleDelete = (): void => {
    const message = `Tem certeza que deseja excluir "${task.title}"?`;
    if (Platform.OS === 'web') {
      // Alert.alert no react-native-web ignora botões com onPress.
      // Usa o confirm nativo do navegador como fallback.
      const confirmed =
        typeof window !== 'undefined' && window.confirm(message);
      if (confirmed) performDelete();
      return;
    }
    Alert.alert('Excluir tarefa', message, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: performDelete,
      },
    ]);
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Header
        title="Detalhes da tarefa"
        showBack
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <View
          style={[
            styles.headerCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.iconRow}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name={
                  (task.categoryIcon in Ionicons.glyphMap
                    ? task.categoryIcon
                    : 'folder-outline') as keyof typeof Ionicons.glyphMap
                }
                size={28}
                color={colors.primary}
              />
            </View>
            <View style={styles.titleArea}>
              <Text style={[styles.category, { color: colors.textMuted }]}>
                {task.category}
              </Text>
              <Text style={[styles.title, { color: colors.text }]}>
                {task.title}
              </Text>
            </View>
          </View>
          <View style={styles.badgeRow}>
            <StatusBadge status={task.status} />
            <StatusBadge priority={task.priority} />
          </View>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Descrição
          </Text>
          <Text style={[styles.description, { color: colors.textMuted }]}>
            {task.description?.trim() || 'Sem descrição.'}
          </Text>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.metaRow}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.textMuted}
            />
            <Text style={[styles.metaLabel, { color: colors.textMuted }]}>
              Criado em
            </Text>
            <Text style={[styles.metaValue, { color: colors.text }]}>
              {formatDate(task.createdAt)}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons
              name="refresh-outline"
              size={16}
              color={colors.textMuted}
            />
            <Text style={[styles.metaLabel, { color: colors.textMuted }]}>
              Atualizado em
            </Text>
            <Text style={[styles.metaValue, { color: colors.text }]}>
              {formatDate(task.updatedAt)}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <CustomButton
            title="Editar"
            onPress={() =>
              navigation.navigate('TaskForm', { taskId: task.id })
            }
            icon={
              <Ionicons name="create-outline" size={18} color="#FFFFFF" />
            }
          />
          <CustomButton
            title="Excluir"
            onPress={handleDelete}
            variant="danger"
            loading={deleting}
            icon={<Ionicons name="trash-outline" size={18} color="#FFFFFF" />}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: 16,
    gap: 14,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  notFoundText: {
    fontSize: 15,
    textAlign: 'center',
  },
  headerCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 28,
  },
  titleArea: {
    flex: 1,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  section: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  metaLabel: {
    fontSize: 13,
    width: 110,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
});
