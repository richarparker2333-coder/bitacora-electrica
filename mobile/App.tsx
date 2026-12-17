import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { EXAMPLE_MEASUREMENTS, HOME_TILES } from './src/data/electricalData';
import { APP_VERSION } from './src/version';
import { isSupabaseConfigured } from './src/lib/supabase';
import { CalculatorScreen } from './src/screens/CalculatorScreen';
import { CommunityPlaceholderScreen } from './src/screens/CommunityPlaceholderScreen';
import { FactsScreen } from './src/screens/FactsScreen';
import { LogScreen } from './src/screens/LogScreen';
import { NewsScreen } from './src/screens/NewsScreen';
import { DARK_THEME, LIGHT_THEME } from './src/theme/colors';
import type { Measurement, MeasurementPreset, TabKey } from './src/types/app';

const STORAGE_KEY = 'bitacora-electrica-v1';

function getTodayKey(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export default function App() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? DARK_THEME : LIGHT_THEME;

  const [tab, setTab] = useState<TabKey>('home');
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const todayKey = getTodayKey();

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setMeasurements(parsed);
      })
      .catch(() => {});
  }, []);

  const persist = (next: Measurement[]) => {
    setMeasurements(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const addMeasurement = (preset: MeasurementPreset) => {
    const entry: Measurement = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      ts: new Date().toISOString(),
      day: todayKey,
      ...preset,
    };
    persist([entry, ...measurements]);
    showToast('Medición guardada');
  };

  const deleteMeasurement = (id: string) => {
    persist(measurements.filter((m) => m.id !== id));
    showToast('Medición borrada');
  };

  const todayEntries = measurements.filter((m) => m.day === todayKey);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.ink }]}>Bitácora Eléctrica</Text>
            <Text style={[styles.subtitle, { color: theme.muted }]}>
              {(isSupabaseConfigured ? 'Modo en línea · Comunidad activa' : 'Tus mediciones, día por día') + ' · v' + APP_VERSION}
            </Text>
          </View>
          <View style={[styles.bolt, { backgroundColor: theme.volt }]}>
            <Text style={styles.boltIcon}>⚡</Text>
          </View>
        </View>

        {tab !== 'home' ? (
          <Pressable onPress={() => setTab('home')} style={styles.backBtn}>
            <Text style={[styles.backText, { color: theme.wire }]}>‹ Inicio</Text>
          </Pressable>
        ) : null}

        {tab === 'home' ? (
          <View>
            <Text style={[styles.hint, { color: theme.muted }]}>Elige qué quieres hacer.</Text>
            <View style={styles.homeGrid}>
              {HOME_TILES.map((tile) => (
                <Pressable
                  key={tile.key}
                  onPress={() => setTab(tile.key)}
                  style={[
                    styles.tile,
                    { backgroundColor: theme.surface, borderColor: theme.line },
                  ]}
                >
                  <View style={[styles.tileIcon, { backgroundColor: theme.volt }]}>
                    <Text style={styles.tileBadge}>{tile.badge}</Text>
                  </View>
                  <Text style={[styles.tileTitle, { color: theme.ink }]}>{tile.title}</Text>
                  <Text style={[styles.tileSub, { color: theme.muted }]}>
                    {tile.key === 'dia'
                      ? `${tile.subtitle} · hoy: ${todayEntries.length}`
                      : tile.subtitle}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {tab === 'dia' ? (
          <LogScreen
            theme={theme}
            dayKey={todayKey}
            entries={todayEntries}
            onAdd={addMeasurement}
            onDelete={deleteMeasurement}
          />
        ) : null}

        {tab === 'ej' ? (
          <View>
            <Text style={[styles.sectionTitle, { color: theme.ink }]}>Ejemplos</Text>
            <Text style={[styles.hint, { color: theme.muted }]}>
              Mediciones típicas de mantenimiento listas para guardar en hoy.
            </Text>
            {EXAMPLE_MEASUREMENTS.map((ex) => (
              <View
                key={`${ex.tipo}-${ex.equipo}`}
                style={[styles.exCard, { backgroundColor: theme.surface, borderColor: theme.line }]}
              >
                <Text style={[styles.exType, { color: theme.muted }]}>{ex.tipo}</Text>
                <Text style={[styles.exVal, { color: theme.ink }]}>
                  {ex.valor} {ex.unidad}
                </Text>
                <Text style={[styles.exEq, { color: theme.ink }]}>{ex.equipo}</Text>
                <Text style={[styles.exNote, { color: theme.muted }]}>{ex.nota}</Text>
                <Pressable
                  onPress={() => addMeasurement(ex)}
                  style={[styles.smBtn, { backgroundColor: theme.wire }]}
                >
                  <Text style={[styles.smBtnText, { color: theme.wireInk }]}>Guardar en hoy</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        {tab === 'calc' ? <CalculatorScreen theme={theme} /> : null}

        {tab === 'not' ? <NewsScreen theme={theme} /> : null}
        {tab === 'dat' ? <FactsScreen theme={theme} /> : null}
        {tab === 'reel' ? <CommunityPlaceholderScreen tab="reel" theme={theme} /> : null}
      </ScrollView>

      {toast ? (
        <View style={[styles.toast, { backgroundColor: theme.ink }]}>
          <Text style={[styles.toastText, { color: theme.bg }]}>{toast}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingTop: Platform.OS === 'android' ? 28 : 0 },
  container: { padding: 16, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 25, fontWeight: '700' },
  subtitle: { fontSize: 13 },
  bolt: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  boltIcon: { fontSize: 20 },
  backBtn: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 6 },
  backText: { fontSize: 17, fontWeight: '600' },
  hint: { fontSize: 14, marginBottom: 12 },
  homeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  tile: {
    width: '48%',
    minHeight: 150,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  tileIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tileBadge: { fontSize: 12, fontWeight: '800', color: '#16202b' },
  tileTitle: { fontSize: 17, fontWeight: '700', marginTop: 4 },
  tileSub: { fontSize: 13, lineHeight: 18 },
  sectionTitle: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  exCard: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  exType: { fontSize: 13 },
  exVal: { fontSize: 22, fontWeight: '700', marginVertical: 2 },
  exEq: { fontWeight: '600' },
  exNote: { fontSize: 13, marginTop: 2 },
  smBtn: { alignSelf: 'flex-start', paddingHorizontal: 14, minHeight: 38, borderRadius: 10, justifyContent: 'center', marginTop: 10 },
  smBtnText: { fontSize: 14, fontWeight: '600' },
  toast: { position: 'absolute', alignSelf: 'center', bottom: 32, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 99 },
  toastText: { fontSize: 14, fontWeight: '600' },
});
