import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';
import type { ThemePalette } from '../../theme/colors';

export type InputInstance = React.ComponentRef<typeof TextInput>;

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

interface LayoutProps {
  theme: ThemePalette;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

// Marco común de las pantallas de cuenta: marca arriba, título y contenido con teclado
export function AuthLayout({ theme, title, subtitle, children, footer }: LayoutProps) {
  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: theme.bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View style={styles.brand}>
          <View style={[styles.bolt, { backgroundColor: theme.volt }]}>
            <Text style={styles.boltIcon}>⚡</Text>
          </View>
          <Text style={[styles.brandText, { color: theme.ink }]}>Bitácora Eléctrica</Text>
        </View>
        <Text style={[styles.title, { color: theme.ink, fontFamily: SERIF }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: theme.muted }]}>{subtitle}</Text> : null}
        <View style={styles.body}>{children}</View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface FieldProps extends Pick<TextInputProps, 'autoComplete' | 'textContentType' | 'returnKeyType' | 'maxLength' | 'autoCapitalize'> {
  theme: ThemePalette;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
  error?: string | null;
  hint?: string | null;
  secure?: boolean;
  keyboardType?: KeyboardTypeOptions;
  inputRef?: React.RefObject<InputInstance | null>;
  placeholder?: string;
  editable?: boolean;
  letterSpaced?: boolean;
}

export function Field({ theme, label, value, onChangeText, onBlur, onSubmitEditing, error, hint, secure, keyboardType, inputRef, placeholder, editable = true, letterSpaced, ...rest }: FieldProps) {
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  const border = error ? theme.danger : focus ? theme.wire : theme.glassLine;
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <View style={[styles.inputWrap, { backgroundColor: theme.glass, borderColor: border }]}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocus(true)}
          onBlur={() => {
            setFocus(false);
            onBlur?.();
          }}
          onSubmitEditing={onSubmitEditing}
          secureTextEntry={!!secure && !show}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor={theme.muted}
          keyboardAppearance="dark"
          autoCorrect={false}
          spellCheck={false}
          editable={editable}
          accessibilityLabel={label}
          style={[styles.input, { color: theme.ink }, letterSpaced && styles.spaced]}
          {...rest}
        />
        {secure ? (
          <Pressable onPress={() => setShow((s) => !s)} accessibilityRole="button" accessibilityLabel={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} style={styles.eye}>
            <Text style={[styles.eyeText, { color: theme.wire }]}>{show ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.error, { color: theme.danger }]} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.hint, { color: theme.muted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

interface BtnProps {
  theme: ThemePalette;
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}
export function PrimaryButton({ theme, label, onPress, loading, disabled }: BtnProps) {
  const off = loading || disabled;
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={[styles.primary, { backgroundColor: theme.wire, opacity: off ? 0.55 : 1 }]}
    >
      {loading ? <ActivityIndicator color={theme.wireInk} /> : <Text style={[styles.primaryText, { color: theme.wireInk }]}>{label}</Text>}
    </Pressable>
  );
}

export function LinkButton({ theme, label, onPress, disabled }: { theme: ThemePalette; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={disabled ? undefined : onPress} accessibilityRole="link" style={styles.linkBtn}>
      <Text style={[styles.linkText, { color: disabled ? theme.muted : theme.wire }]}>{label}</Text>
    </Pressable>
  );
}

export function Banner({ theme, kind, text }: { theme: ThemePalette; kind: 'error' | 'info'; text: string }) {
  const c = kind === 'error' ? theme.danger : theme.wire;
  return (
    <View style={[styles.banner, { backgroundColor: c + '14', borderColor: c + '66' }]} accessibilityLiveRegion="polite">
      <Text style={[styles.bannerText, { color: kind === 'error' ? theme.danger : theme.ink }]}>{text}</Text>
    </View>
  );
}

// Cuenta regresiva para pedir otro código o esperar tras demasiados intentos
export function useCooldown(): [number, (seconds: number) => void] {
  const [left, setLeft] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );
  const start = (seconds: number) => {
    if (timer.current) clearInterval(timer.current);
    setLeft(seconds);
    timer.current = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          if (timer.current) clearInterval(timer.current);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
  };
  return [left, start];
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 20, paddingTop: 48, paddingBottom: 48 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 },
  bolt: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  boltIcon: { fontSize: 20 },
  brandText: { fontSize: 18, fontWeight: '700' },
  title: { fontSize: 30, fontWeight: '700' },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 8 },
  body: { marginTop: 22 },
  footer: { marginTop: 18, alignItems: 'center' },
  field: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 1.1, marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 16, minHeight: 52 },
  input: { flex: 1, minWidth: 0, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12 },
  spaced: { fontSize: 26, letterSpacing: 8, textAlign: 'center' },
  eye: { paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
  eyeText: { fontSize: 13, fontWeight: '700' },
  error: { fontSize: 13, lineHeight: 18, marginTop: 6 },
  hint: { fontSize: 12, lineHeight: 17, marginTop: 6 },
  primary: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  primaryText: { fontSize: 16, fontWeight: '800' },
  linkBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  linkText: { fontSize: 15, fontWeight: '700' },
  banner: { borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 14 },
  bannerText: { fontSize: 14, lineHeight: 20 },
});
