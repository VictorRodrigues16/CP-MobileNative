import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Header } from '../../components/Header';
import { CustomButton } from '../../components/CustomButton';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../hooks/useTasks';
import { fetchMotivationalQuote, type Quote } from '../../services/api';
import type { TabParamList, RootStackParamList } from '../../types/navigation';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { user, treatment } = useAuth();
  const { tasks, pendingCount, doingCount, doneCount } = useTasks();

  const [quote, setQuote] = useState<Quote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState<boolean>(true);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const loadQuote = useCallback(async (): Promise<void> => {
    setLoadingQuote(true);
    setQuoteError(null);
    try {
      const data = await fetchMotivationalQuote();
      setQuote(data);
    } catch {
      setQuoteError('Não foi possível carregar a frase do dia.');
    } finally {
      setLoadingQuote(false);
    }
  }, []);

  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Header title="Início" />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={loadingQuote}
            onRefresh={loadQuote}
            tintColor={colors.primary}
          />
        }
      >
        <View
          style={[
            styles.welcome,
            {
              backgroundColor: colors.primary + '15',
              borderColor: colors.primary,
            },
          ]}
        >
          <View style={styles.welcomeRow}>
            <Ionicons name="hand-right" size={18} color={colors.primary} />
            <Text style={[styles.welcomeHi, { color: colors.primary }]}>
              Olá, {treatment} {user?.name ?? 'visitante'}!
            </Text>
          </View>
          <Text style={[styles.welcomeText, { color: colors.text }]}>
            Bem-vindo(a) ao TaskFlow. Você tem {tasks.length}{' '}
            {tasks.length === 1 ? 'tarefa' : 'tarefas'} no total.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="time-outline" size={22} color={colors.warning} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {pendingCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Pendentes
            </Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="play-circle-outline" size={22} color={colors.info} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {doingCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Em andamento
            </Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color={colors.success}
            />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {doneCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Concluídas
            </Text>
          </View>
        </View>

        <Pressable
          onPress={loadQuote}
          style={[
            styles.quoteStrip,
            {
              backgroundColor: colors.surface,
              borderLeftColor: colors.primary,
              borderColor: colors.border,
            },
          ]}
        >
          {loadingQuote ? (
            <ActivityIndicator color={colors.primary} />
          ) : quoteError ? (
            <View style={styles.quoteRow}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.danger}
              />
              <Text style={[styles.quoteErrorText, { color: colors.danger }]}>
                {quoteError} Toque para tentar novamente.
              </Text>
            </View>
          ) : quote ? (
            <View>
              <View style={styles.quoteRow}>
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={colors.primary}
                />
                <Text
                  style={[styles.quoteLabel, { color: colors.primary }]}
                >
                  Frase do dia
                </Text>
              </View>
              <Text
                style={[styles.quoteText, { color: colors.text }]}
                numberOfLines={3}
              >
                {quote.quote}
              </Text>
              <Text
                style={[styles.quoteAuthor, { color: colors.textMuted }]}
              >
                — {quote.author}
              </Text>
            </View>
          ) : null}
        </Pressable>

        <CustomButton
          title="Ver minhas tarefas"
          onPress={() => navigation.navigate('Tasks')}
          icon={<Ionicons name="list" size={18} color="#FFFFFF" />}
        />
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
  welcome: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  welcomeHi: {
    fontSize: 14,
    fontWeight: '700',
  },
  welcomeText: {
    fontSize: 15,
    lineHeight: 21,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  quoteStrip: {
    padding: 12,
    paddingLeft: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderLeftWidth: 4,
    gap: 4,
  },
  quoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quoteLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 4,
  },
  quoteAuthor: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  quoteErrorText: {
    fontSize: 13,
    flex: 1,
  },
});
