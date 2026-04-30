import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { CustomButton } from '../../components/CustomButton';
import { CustomInput } from '../../components/CustomInput';
import { useTaskContext } from '../../context/TaskContext';
import { useTheme } from '../../context/ThemeContext';
import {
  fetchCategories,
  type CategoryOption,
} from '../../services/api';
import type { TaskPriority, TaskStatus } from '../../types/task';
import type { TaskStackScreenProps } from '../../types/navigation';

type Props = TaskStackScreenProps<'TaskForm'>;

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'em_andamento', label: 'Em andamento' },
  { value: 'concluida', label: 'Concluída' },
];

const priorityOptions: { value: TaskPriority; label: string }[] = [
  { value: 'baixa', label: 'Baixa' },
  { value: 'media', label: 'Média' },
  { value: 'alta', label: 'Alta' },
];

export function TaskFormScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const { addTask, updateTask, getTaskById } = useTaskContext();

  const taskId = route.params?.taskId;
  const editing = useMemo(
    () => (taskId ? getTaskById(taskId) : undefined),
    [taskId, getTaskById],
  );

  const [title, setTitle] = useState<string>(editing?.title ?? '');
  const [description, setDescription] = useState<string>(
    editing?.description ?? '',
  );
  const [status, setStatus] = useState<TaskStatus>(
    editing?.status ?? 'pendente',
  );
  const [priority, setPriority] = useState<TaskPriority>(
    editing?.priority ?? 'media',
  );
  const [categorySlug, setCategorySlug] = useState<string>(
    editing?.category ?? '',
  );
  const [categoryIcon, setCategoryIcon] = useState<string>(
    editing?.categoryIcon ?? 'folder-outline',
  );

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState<boolean>(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  const loadCategories = useCallback(async (): Promise<void> => {
    setLoadingCategories(true);
    setCategoryError(null);
    try {
      const data = await fetchCategories();
      setCategories(data);
      if (!editing && data.length > 0 && !categorySlug) {
        setCategorySlug(data[0].name);
        setCategoryIcon(data[0].icon);
      }
    } catch {
      setCategoryError('Não foi possível carregar categorias.');
    } finally {
      setLoadingCategories(false);
    }
  }, [editing, categorySlug]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSelectCategory = (cat: CategoryOption): void => {
    setCategorySlug(cat.name);
    setCategoryIcon(cat.icon);
  };

  const handleSave = async (): Promise<void> => {
    setTitleError(null);
    if (!title.trim()) {
      setTitleError('O título é obrigatório.');
      return;
    }
    if (!categorySlug) {
      setCategoryError('Selecione uma categoria.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateTask(editing.id, {
          title,
          description,
          status,
          priority,
          category: categorySlug,
          categoryIcon,
        });
      } else {
        await addTask({
          title,
          description,
          status,
          priority,
          category: categorySlug,
          categoryIcon,
        });
      }
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Header
        title={editing ? 'Editar tarefa' : 'Nova tarefa'}
        showBack
        onBack={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <CustomInput
            label="Título *"
            value={title}
            onChangeText={setTitle}
            placeholder="Ex: Estudar React Native"
            error={titleError}
          />

          <CustomInput
            label="Descrição"
            value={description}
            onChangeText={setDescription}
            placeholder="Detalhes opcionais"
            multiline
            numberOfLines={4}
          />

          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Status
          </Text>
          <View style={styles.optionsRow}>
            {statusOptions.map((opt) => {
              const active = opt.value === status;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setStatus(opt.value)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? colors.primaryText : colors.text },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Prioridade
          </Text>
          <View style={styles.optionsRow}>
            {priorityOptions.map((opt) => {
              const active = opt.value === priority;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setPriority(opt.value)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? colors.primaryText : colors.text },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.categoryHeader}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              Categoria (via API)
            </Text>
            <Pressable onPress={loadCategories} hitSlop={8}>
              <Ionicons name="refresh" size={18} color={colors.primary} />
            </Pressable>
          </View>

          {loadingCategories ? (
            <ActivityIndicator color={colors.primary} style={styles.loading} />
          ) : categoryError ? (
            <View style={styles.errorRow}>
              <Text style={{ color: colors.danger, flex: 1 }}>
                {categoryError}
              </Text>
              <CustomButton
                title="Recarregar"
                onPress={loadCategories}
                variant="ghost"
              />
            </View>
          ) : (
            <View style={styles.categoriesGrid}>
              {categories.map((cat) => {
                const active = cat.name === categorySlug;
                return (
                  <Pressable
                    key={cat.slug}
                    onPress={() => handleSelectCategory(cat)}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: active
                          ? colors.primary + '22'
                          : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as keyof typeof Ionicons.glyphMap}
                      size={18}
                      color={active ? colors.primary : colors.text}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.categoryName,
                        { color: active ? colors.primary : colors.text },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <CustomButton
            title={editing ? 'Salvar alterações' : 'Criar tarefa'}
            onPress={handleSave}
            loading={saving}
            icon={
              <Ionicons
                name={editing ? 'save-outline' : 'add-circle-outline'}
                size={18}
                color="#FFFFFF"
              />
            }
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  loading: {
    marginVertical: 16,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 110,
  },
  categoryIcon: {
    fontSize: 18,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  saveButton: {
    marginTop: 12,
  },
});
