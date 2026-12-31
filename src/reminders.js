import * as Notifications from 'expo-notifications';
import { dayKey, toDate } from './dates';

const CHANNEL = 'task-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function setupReminders() {
  // No "sound" key means the phone's default notification sound.
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Task reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function syncReminders(tasks) {
  const wanted = tasks.filter((t) => t.time && !t.done && toDate(t.date, t.time) > new Date());
  const ids = new Set(wanted.map((t) => t.id));
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (!ids.has(n.identifier)) await Notifications.cancelScheduledNotificationAsync(n.identifier);
  }
  for (const t of wanted) {
    await Notifications.scheduleNotificationAsync({
      identifier: t.id, // same id replaces the old reminder
      content: { title: t.title, body: `Due at ${t.time}`, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: toDate(t.date, t.time), channelId: CHANNEL },
    });
  }
  for (const t of tasks) {
    if (t.done && t.date === dayKey()) await Notifications.dismissNotificationAsync(t.id);
  }
}
