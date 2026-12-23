import React from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import type { ThemePalette } from '../theme/colors';
import { APP_VERSION } from '../version';

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

export function AccountScreen({ theme }: { theme: ThemePalette }) {
  const { enabled, user, profile, signOut } = useAuth();
  const initial = (profile?.username ?? user?.email ?? '?').charAt(0).toUpperCase();

  const confirmSignOut = () => {
    Alert.alert('Cerrar sesión', '¿Quieres cerrar la sesión en este teléfono?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <View>
      <Text style={[styles.overline, { color: theme.wire }]}>MI CUENTA</Text>
      <Text style={[styles.title, { color: theme.ink, fontFamily: SERIF }]}>Cuenta</Text>
      <View style={[styles.ruleThick, { backgroundColor: theme.ink }]} />
      <View style={[styles.ruleThin, { backgroundColor: theme.line }]} />

      {enabled && user ? (
        <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.line }]}>
          <View style={[styles.avatar, { backgroundColor: theme.wire }]}>
            <Text style={[styles.avatarText, { color: theme.wireInk }]}>{initial}</Text>
          </View>
          <Text style={[styles.name, { color: theme.ink }]}>{profile?.full_name || profile?.username || 'Mi cuenta'}</Text>
          {profile?.username ? <Text style={[styles.meta, { color: theme.wire }]}>@{profile.username}</Text> : null}
          <Text style={[styles.meta, { color: theme.muted }]}>{user.email}</Text>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.line }]}>
          <Text style={[styles.meta, { color: theme.muted }]}>
            La app funciona en modo local: no hay conexión con el servidor configurada, así que no hay cuenta.
          </Text>
        </View>
      )}

      {enabled && user ? (
        <Pressable onPress={confirmSignOut} accessibilityRole="button" style={[styles.btn, { borderColor: theme.danger }]}>
          <Text style={[styles.btnText, { color: theme.danger }]}>Cerrar sesión</Text>
        </Pressable>
      ) : null}
      <Text style={[styles.version, { color: theme.muted }]}>Bitácora Eléctrica · v{APP_VERSION}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overline: { fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  title: { fontSize: 30, fontWeight: '700', marginTop: 4, marginBottom: 12 },
  ruleThick: { height: 2 },
  ruleThin: { height: 1, marginTop: 3 },
  card: { borderWidth: 1, borderRadius: 22, padding: 20, marginTop: 18, alignItems: 'center', gap: 4 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  avatarText: { fontSize: 30, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '700' },
  meta: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  btn: { borderWidth: 1.5, borderRadius: 26, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  btnText: { fontSize: 16, fontWeight: '800' },
  version: { fontSize: 12, textAlign: 'center', marginTop: 24 },
});
