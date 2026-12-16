import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MEASUREMENT_TYPES } from '../data/electricalData';
import type { ThemePalette } from '../theme/colors';
import type { Measurement, MeasurementPreset } from '../types/app';

interface Props {
  theme: ThemePalette;
  dayKey: string;
  entries: Measurement[];
  onAdd: (preset: MeasurementPreset) => void;
  onDelete: (id: string) => void;
}

export function LogScreen({ theme, dayKey, entries, onAdd, onDelete }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [tipo, setTipo] = useState('Voltaje');
  const [valor, setValor] = useState('');
  const [unidad, setUnidad] = useState('V');
  const [equipo, setEquipo] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState('');

  const typeKeys = Object.keys(MEASUREMENT_TYPES);

  const openModal = () => {
    setTipo('Voltaje');
    setUnidad(MEASUREMENT_TYPES.Voltaje);
    setValor('');
    setEquipo('');
    setNota('');
    setError('');
    setModalOpen(true);
  };

  const handleSave = () => {
    const cleanVal = valor.trim();
    if (!cleanVal) {
      setError('Escribe el valor medido.');
      return;
    }
    onAdd({
      tipo,
      valor: cleanVal,
      unidad: unidad.trim(),
      equipo: equipo.trim(),
      nota: nota.trim(),
    });
    setModalOpen(false);
  };

  const handleShare = async () => {
    if (!entries.length) return;
    const lines = entries.map(
      (e) =>
        `${e.tipo}: ${e.valor} ${e.unidad}${e.equipo ? ` (${e.equipo})` : ''}${e.nota ? ` — ${e.nota}` : ''}`,
    );
    await Share.share({
      message: `Bitácora eléctrica — ${dayKey}\n${lines.join('\n')}`,
    });
  };

  return (
    <View>
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.heading, { color: theme.ink }]}>Registros del día</Text>
          <Text style={[styles.hint, { color: theme.muted }]}>
            {dayKey} · {entries.length} mediciones
          </Text>
        </View>
        <Pressable
          onPress={openModal}
          style={[styles.addBtn, { backgroundColor: theme.volt }]}
        >
          <Text style={styles.addBtnText}>+ Nueva</Text>
        </Pressable>
      </View>

      {entries.length === 0 ? (
        <View style={[styles.empty, { borderColor: theme.line }]}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>
            Aún no hay mediciones hoy. Toca "+ Nueva" para guardar una o usa la sección Ejemplos.
          </Text>
        </View>
      ) : (
        entries.map((item) => (
          <View
            key={item.id}
            style={[
              styles.entry,
              {
                backgroundColor: theme.surface,
                borderColor: theme.line,
                borderLeftColor: theme.wire,
              },
            ]}
          >
            <View style={styles.entryTop}>
              <Text style={[styles.meta, { color: theme.muted }]}>{item.tipo}</Text>
              <Text style={[styles.meta, { color: theme.muted }]}>
                {new Date(item.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <Text style={[styles.val, { color: theme.ink }]}>
              {item.valor}{' '}
              <Text style={[styles.unit, { color: theme.muted }]}>{item.unidad}</Text>
            </Text>
            {item.equipo ? (
              <Text style={[styles.eq, { color: theme.ink }]}>{item.equipo}</Text>
            ) : null}
            {item.nota ? (
              <Text style={[styles.note, { color: theme.muted }]}>{item.nota}</Text>
            ) : null}
            <Pressable onPress={() => onDelete(item.id)} style={styles.delWrap}>
              <Text style={[styles.delText, { color: theme.danger }]}>Borrar</Text>
            </Pressable>
          </View>
        ))
      )}

      {entries.length > 0 ? (
        <Pressable
          onPress={handleShare}
          style={[
            styles.shareBtn,
            { backgroundColor: theme.surface, borderColor: theme.line },
          ]}
        >
          <Text style={[styles.shareText, { color: theme.ink }]}>Compartir resumen del día</Text>
        </Pressable>
      ) : null}

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: theme.surface }]}>
            <Text style={[styles.heading, { color: theme.ink }]}>Nueva medición</Text>
            <Text style={[styles.label, { color: theme.ink }]}>Tipo de dato</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              {typeKeys.map((k) => {
                const active = k === tipo;
                return (
                  <Pressable
                    key={k}
                    onPress={() => {
                      setTipo(k);
                      setUnidad(MEASUREMENT_TYPES[k] ?? '');
                    }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.wire : theme.bg,
                        borderColor: active ? theme.wire : theme.line,
                      },
                    ]}
                  >
                    <Text style={{ color: active ? theme.wireInk : theme.ink, fontWeight: '600' }}>
                      {k}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={[styles.label, { color: theme.ink }]}>Valor</Text>
                <TextInput
                  value={valor}
                  onChangeText={setValor}
                  keyboardType="decimal-pad"
                  placeholder="220"
                  placeholderTextColor={theme.muted}
                  style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink }]}
                />
              </View>
              <View style={styles.flex1}>
                <Text style={[styles.label, { color: theme.ink }]}>Unidad</Text>
                <TextInput
                  value={unidad}
                  onChangeText={setUnidad}
                  placeholder="V"
                  placeholderTextColor={theme.muted}
                  style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink }]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: theme.ink }]}>Equipo o ubicación</Text>
            <TextInput
              value={equipo}
              onChangeText={setEquipo}
              placeholder="Motor bomba 2, tablero A"
              placeholderTextColor={theme.muted}
              style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink }]}
            />

            <Text style={[styles.label, { color: theme.ink }]}>Nota</Text>
            <TextInput
              value={nota}
              onChangeText={setNota}
              placeholder="Opcional: condiciones de la medición"
              placeholderTextColor={theme.muted}
              style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink }]}
            />

            {error ? <Text style={[styles.err, { color: theme.danger }]}>{error}</Text> : null}

            <Pressable onPress={handleSave} style={[styles.modalBtn, { backgroundColor: theme.wire }]}>
              <Text style={[styles.modalBtnText, { color: theme.wireInk }]}>Guardar medición</Text>
            </Pressable>
            <Pressable
              onPress={() => setModalOpen(false)}
              style={[styles.modalBtn, { backgroundColor: theme.bg, borderColor: theme.line, borderWidth: 1 }]}
            >
              <Text style={[styles.modalBtnText, { color: theme.ink }]}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  heading: { fontSize: 22, fontWeight: '700' },
  hint: { fontSize: 13 },
  addBtn: { paddingHorizontal: 14, minHeight: 40, borderRadius: 12, justifyContent: 'center' },
  addBtnText: { fontSize: 15, fontWeight: '700', color: '#16202b' },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 14, padding: 28, alignItems: 'center' },
  emptyText: { textAlign: 'center', fontSize: 14 },
  entry: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 12, padding: 14, marginBottom: 10 },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { fontSize: 13 },
  val: { fontSize: 26, fontWeight: '700', marginTop: 2 },
  unit: { fontSize: 16, fontWeight: '600' },
  eq: { fontWeight: '600', marginTop: 4 },
  note: { fontSize: 13, marginTop: 2 },
  delWrap: { alignSelf: 'flex-end', marginTop: 6 },
  delText: { fontSize: 13, fontWeight: '600' },
  shareBtn: { minHeight: 48, borderWidth: 1, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  shareText: { fontSize: 15, fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: 32 },
  chipsScroll: { marginVertical: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, borderWidth: 1, marginRight: 8 },
  row: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 4 },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 15 },
  err: { fontSize: 13, fontWeight: '600', marginTop: 8 },
  modalBtn: { minHeight: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  modalBtnText: { fontSize: 15, fontWeight: '600' },
});
