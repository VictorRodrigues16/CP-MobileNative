import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../../components/CustomButton';
import { CustomInput } from '../../components/CustomInput';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export function LoginScreen() {
  const { signIn } = useAuth();
  const { colors } = useTheme();

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async (): Promise<void> => {
    setError(null);
    if (!username.trim() || !password.trim()) {
      setError('Preencha usuário e senha');
      return;
    }
    setLoading(true);
    try {
      const result = await signIn(username.trim(), password);
      if (!result) {
        setError('Credenciais inválidas');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark-done" size={36} color="#FFFFFF" />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>TaskFlow</Text>
          <Text style={[styles.tagline, { color: colors.textMuted }]}>
            Suas tarefas, organizadas.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>Entrar</Text>

          <CustomInput
            label="Usuário"
            value={username}
            onChangeText={setUsername}
            placeholder="ex: admin ou user"
            autoCapitalize="none"
          />
          <CustomInput
            label="Senha"
            value={password}
            onChangeText={setPassword}
            placeholder="sua senha"
            secureTextEntry
          />

          {error ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: colors.danger + '22',
                  borderColor: colors.danger,
                },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.danger}
              />
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {error}
              </Text>
            </View>
          ) : null}

          <CustomButton
            title="Entrar"
            onPress={handleLogin}
            loading={loading}
            icon={<Ionicons name="log-in-outline" size={18} color="#FFFFFF" />}
          />

          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Use admin/123 para perfil admin{'\n'}ou user/123 para perfil usuário
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  brand: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
  },
  tagline: {
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  hint: {
    fontSize: 12,
    marginTop: 14,
    textAlign: 'center',
    lineHeight: 18,
  },
});
