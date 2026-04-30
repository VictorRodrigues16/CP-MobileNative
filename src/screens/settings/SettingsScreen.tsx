import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/Header';
import { CustomButton } from '../../components/CustomButton';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { UserTreatment } from '../../types/user';

const treatmentOptions: UserTreatment[] = ['Sr.', 'Sra.', 'Srta.'];

export function SettingsScreen() {
  const { user, treatment, setTreatment, signOut } = useAuth();
  const { mode, colors, toggleTheme } = useTheme();

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Header title="Configurações" />
      <ScrollView contentContainerStyle={styles.container}>
        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Perfil
          </Text>
          <View style={styles.row}>
            <Ionicons
              name="person-outline"
              size={20}
              color={colors.textMuted}
            />
            <View style={styles.rowText}>
              <Text style={[styles.rowLabel, { color: colors.textMuted }]}>
                Nome
              </Text>
              <Text style={[styles.rowValue, { color: colors.text }]}>
                {user?.name ?? '—'}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={colors.textMuted}
            />
            <View style={styles.rowText}>
              <Text style={[styles.rowLabel, { color: colors.textMuted }]}>
                Tipo de perfil
              </Text>
              <Text style={[styles.rowValue, { color: colors.text }]}>
                {user?.role === 'admin'
                  ? 'Administrador'
                  : 'Usuário Comum'}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <Ionicons name="at-outline" size={20} color={colors.textMuted} />
            <View style={styles.rowText}>
              <Text style={[styles.rowLabel, { color: colors.textMuted }]}>
                Usuário
              </Text>
              <Text style={[styles.rowValue, { color: colors.text }]}>
                @{user?.username ?? '—'}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Preferência de tratamento
          </Text>
          <View style={styles.optionsRow}>
            {treatmentOptions.map((opt) => {
              const active = opt === treatment;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setTreatment(opt)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.surfaceAlt,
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
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Aparência
          </Text>
          <Pressable
            onPress={toggleTheme}
            style={[
              styles.themeToggle,
              { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Ionicons
              name={mode === 'dark' ? 'moon' : 'sunny'}
              size={22}
              color={colors.primary}
            />
            <View style={styles.rowText}>
              <Text style={[styles.rowLabel, { color: colors.textMuted }]}>
                Tema atual
              </Text>
              <Text style={[styles.rowValue, { color: colors.text }]}>
                {mode === 'dark' ? 'Escuro' : 'Claro'}
              </Text>
            </View>
            <Ionicons
              name="swap-horizontal"
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        </View>

        <CustomButton
          title="Sair da conta"
          variant="danger"
          onPress={signOut}
          icon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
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
  section: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 12,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  themeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
});
