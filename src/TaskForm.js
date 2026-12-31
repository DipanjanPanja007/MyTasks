import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { dayKey, toDate } from './data';
import { PRIORITY, prettyTime, useTheme } from './theme';

export default function TaskForm({ task, onSave, onClose }) {
  const c = useTheme();
  const [form, setForm] = useState({
    title: task.title ?? '', date: task.date ?? dayKey(), time: task.time ?? null,
    priority: task.priority ?? 2, repeat: task.repeat ?? 'none',
  });
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const pick = (mode) => DateTimePickerAndroid.open({
    mode,
    value: toDate(form.date, form.time),
    onValueChange: (_, d) => set(mode === 'date' ? { date: dayKey(d) } : { time: d.toTimeString().slice(0, 5) }),
  });
  const chip = (label, onPress, on, color = c.accent) => (
    <Pressable key={label} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}
      style={{ minHeight: 52, flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: 2, borderColor: on ? color : c.line, backgroundColor: c.card }}>
      <Text style={{ color: on ? color : c.text, fontSize: 16, fontWeight: on ? '700' : '400' }}>{label}</Text>
    </Pressable>
  );
  const row = { flexDirection: 'row', gap: 8, alignItems: 'center' };
  const ready = form.title.trim().length > 0;

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
      <TextInput value={form.title} onChangeText={(title) => set({ title })} placeholder="What needs doing?" placeholderTextColor={c.muted} multiline autoFocus
        style={{ minHeight: 88, fontSize: 20, color: c.text, backgroundColor: c.card, borderRadius: 12, padding: 16, textAlignVertical: 'top' }} />
      <View style={row}>{PRIORITY.map((label, i) => chip(label, () => set({ priority: i + 1 }), form.priority === i + 1, c.p[i]))}</View>
      <View style={row}>
        {chip(toDate(form.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), () => pick('date'))}
        {chip(form.time ? prettyTime(form.time) : 'Add time', () => pick('time'))}
        {form.time && chip('No time', () => set({ time: null }))}
      </View>
      <View style={[row, { justifyContent: 'space-between', minHeight: 52 }]}>
        <Text style={{ color: c.text, fontSize: 16 }}>Repeat daily</Text>
        <Switch value={form.repeat === 'daily'} onValueChange={(v) => set({ repeat: v ? 'daily' : 'none' })} trackColor={{ true: c.accent }} />
      </View>
      <View style={row}>
        {chip('Cancel', onClose)}
        {chip('Save task', () => ready && onSave({ ...form, title: form.title.trim() }), ready)}
      </View>
    </ScrollView>
  );
}
