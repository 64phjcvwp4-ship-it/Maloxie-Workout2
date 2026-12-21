import { useEffect } from 'react';
import {
  getNotificationPermission,
  HABIT_REMINDERS_UPDATED_EVENT,
  loadHabitReminders,
  saveHabitReminders,
  sendBrowserNotification,
} from '../services/notifications';
import {
  restoreServerPushIfSubscribed,
  syncRemindersToServer,
} from '../services/webPush';

function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function localTimeKey(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function useHabitReminderScheduler() {
  useEffect(() => {
    let checking = false;

    const syncServerPush = () => {
      const reminders = loadHabitReminders();
      void syncRemindersToServer(reminders);
    };

    const checkReminders = async () => {
      if (checking) return;
      if (getNotificationPermission() !== 'granted') return;

      checking = true;
      try {
        const now = new Date();
        const today = localDateKey(now);
        const currentTime = localTimeKey(now);
        const weekday = now.getDay();

        const reminders = loadHabitReminders();
        let dirty = false;

        for (const rem of reminders) {
          if (!rem.enabled) continue;
          if (!rem.days.includes(weekday)) continue;
          if (rem.time !== currentTime) continue;
          if (rem.lastFiredDate === today) continue;

          const sent = await sendBrowserNotification({
            title: rem.title,
            body: rem.message,
            tag: `maloxie-habit-${rem.id}`,
          });

          if (sent) {
            rem.lastFiredDate = today;
            dirty = true;
          }
        }

        if (dirty) {
          saveHabitReminders(reminders);
        }
      } finally {
        checking = false;
      }
    };

    void restoreServerPushIfSubscribed(loadHabitReminders());
    void checkReminders();
    const interval = window.setInterval(() => {
      void checkReminders();
    }, 20000);

    const onFocusOrVisible = () => {
      if (!document.hidden) {
        void restoreServerPushIfSubscribed(loadHabitReminders());
        void checkReminders();
      }
    };

    const onUpdated = () => {
      syncServerPush();
      void checkReminders();
    };

    const onOnline = () => {
      void restoreServerPushIfSubscribed(loadHabitReminders());
      void checkReminders();
    };

    window.addEventListener('focus', onFocusOrVisible);
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener(HABIT_REMINDERS_UPDATED_EVENT, onUpdated);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocusOrVisible);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener(HABIT_REMINDERS_UPDATED_EVENT, onUpdated);
    };
  }, []);
}
