import { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, Linking, Modal, Pressable, SectionList, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { dayKey, removeTask, toDate, toggle, update, upsert } from './src/data';
import { setupReminders } from './src/reminders';
import TaskForm from './src/TaskForm';
import { PRIORITY, prettyTime, useTheme } from './src/theme';

const byTime = (a, b) => (a.date + (a.time ?? '99')).localeCompare(b.date + (b.time ?? '99')) || a.priority - b.priority;

function sections(tasks, now) {
  const today = dayKey(now);
  // Missed past copies of daily tasks are history, not overdue.
  const late = (t) => !t.done && ((t.date < today && !t.seriesId) || (t.date === today && t.time && toDate(t.date, t.time) < now));
  const mine = tasks.filter((t) => t.date === today && !late(t));
  const seen = new Set(); // show only the next copy of each daily task
  const upcoming = tasks.filter((t) => t.date > today).sort(byTime)
    .filter((t) => !t.seriesId || (!seen.has(t.seriesId) && seen.add(t.seriesId)));
  return [
    { title: 'Overdue', data: tasks.filter(late).sort(byTime) },
    { title: 'Timed today', data: mine.filter((t) => t.time).sort(byTime) },
    { title: 'Checklist', data: mine.filter((t) => !t.time).sort((a, b) => a.priority - b.priority) },
    { title: 'Upcoming', data: upcoming },
  ].filter((s) => s.data.length);
}

function Today() {
  const c = useTheme();
  const [tasks, setTasks] = useState([]);
  const [editing, setEditing] = useState(null);
  const [now, setNow] = useState(new Date());
  const [allowed, setAllowed] = useState(true);
  const change = useCallback((fn) => update(fn).then(setTasks).catch((e) => Alert.alert('Could not save', e.message)), []);

  useEffect(() => {
    setupReminders().then(setAllowed).catch(() => setAllowed(false)).finally(() => change());
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { setNow(new Date()); change(); } });
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => { sub.remove(); clearInterval(timer); };
  }, [change]);
  const today = dayKey(now);
  useEffect(() => { change(); }, [today, change]);

  const confirmDelete = (t) => Alert.alert('Delete task?', t.seriesId ? `${t.title}\nThis also stops the daily repeat.` : t.title, [
    { text: 'Keep' },
    { text: 'Delete', style: 'destructive', onPress: () => change((all) => removeTask(all, t)) },
  ]);
  const action = (label, onPress) => (
    <Pressable onPress={onPress} style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }}>
      <Text style={{ color: c.muted, fontSize: 14 }}>{label}</Text>
    </Pressable>
  );

  const renderItem = ({ item: t }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: 12, marginBottom: 8, paddingRight: 8, borderLeftWidth: 6, borderLeftColor: c.p[t.priority - 1] }}>
      <Pressable onPress={() => change((all) => toggle(all, t.id))} accessibilityRole="checkbox" accessibilityState={{ checked: t.done }}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 64 }}>
        <View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: c.accent, backgroundColor: t.done ? c.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {t.done && <Text style={{ color: c.onAccent, fontWeight: '900' }}>✓</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.done ? c.muted : c.text, fontSize: 17, textDecorationLine: t.done ? 'line-through' : 'none' }}>{t.title}</Text>
          <Text style={{ color: c.muted, fontSize: 13 }}>
            <Text style={{ color: c.p[t.priority - 1], fontWeight: '700' }}>{PRIORITY[t.priority - 1]}</Text>
            {t.date !== today ? `  ${toDate(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : ''}
            {t.time ? `  ${prettyTime(t.time)}` : ''}{t.repeat === 'daily' ? '  Daily' : ''}
          </Text>
        </View>
      </Pressable>
      {action('Edit', () => setEditing(t))}
      {action('Delete', () => confirmDelete(t))}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="auto" />
      <SectionList sections={sections(tasks, now)} keyExtractor={(t) => t.id} renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListHeaderComponent={
          <View>
            <Text style={{ color: c.text, fontSize: 28, fontWeight: '800' }}>{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            {!allowed && <Text onPress={() => Linking.openSettings()} style={{ color: c.p[0], paddingVertical: 12 }}>Reminders are off. Tap to allow notifications.</Text>}
          </View>
        }
        ListEmptyComponent={<Text style={{ color: c.muted, fontSize: 16, marginTop: 24 }}>No tasks yet. Tap “Add task” to start.</Text>}
        renderSectionHeader={({ section }) => <Text style={{ color: c.muted, fontSize: 15, fontWeight: '700', paddingTop: 16, paddingBottom: 8, backgroundColor: c.bg }}>{section.title}</Text>} />
      <Pressable onPress={() => setEditing({})} style={{ margin: 16, minHeight: 56, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: c.onAccent, fontSize: 18, fontWeight: '700' }}>Add task</Text>
      </Pressable>
      <Modal visible={!!editing} animationType="slide" onRequestClose={() => setEditing(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          {editing && <TaskForm task={editing} onClose={() => setEditing(null)}
            onSave={(form) => { change((all) => upsert(all, form, editing.id ? editing : null)); setEditing(null); }} />}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Today /></SafeAreaProvider>;
}
