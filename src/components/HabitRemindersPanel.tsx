import React, { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlarmClockIcon,
  BellDotIcon,
  CheckmarkCircle02Icon,
  Delete02Icon,
} from '@hugeicons/core-free-icons';
import { MaloxieButton, MaloxieIconButton } from './ui/MaloxieButton';
import { VisualGuideCard } from './ui/VisualGuideCard';
import { useLanguage } from '../context/LanguageContext';
import {
  DEFAULT_HABIT_REMINDERS,
  getNotificationPermission,
  loadHabitReminders,
  requestNotificationPermission,
  saveHabitReminders,
  sendBrowserNotification,
  type HabitReminder,
  type NotificationPermissionState,
} from '../services/notifications';
import {
  disableServerPush,
  enableServerPush,
  getWebPushStatus,
  sendServerTestPush,
  syncRemindersToServer,
  WEB_PUSH_STATUS_EVENT,
  type WebPushStatus,
} from '../services/webPush';

const WEEKDAYS = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

export const HabitRemindersPanel: React.FC = () => {
  const { t } = useLanguage();
  const [permission, setPermission] = useState<NotificationPermissionState>(() =>
    getNotificationPermission()
  );
  const [pushStatus, setPushStatus] = useState<WebPushStatus>('inactive');
  const [pushBusy, setPushBusy] = useState(false);
  const [reminders, setReminders] = useState<HabitReminder[]>(() => loadHabitReminders());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newDays, setNewDays] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    const refreshStatus = () => {
      setPermission(getNotificationPermission());
      void getWebPushStatus().then((status) => {
        if (active) setPushStatus(status);
      });
    };
    refreshStatus();
    window.addEventListener(WEB_PUSH_STATUS_EVENT, refreshStatus);
    window.addEventListener('focus', refreshStatus);
    return () => {
      active = false;
      window.removeEventListener(WEB_PUSH_STATUS_EVENT, refreshStatus);
      window.removeEventListener('focus', refreshStatus);
    };
  }, []);

  const persist = (next: HabitReminder[]) => {
    setReminders(next);
    saveHabitReminders(next);
    void syncRemindersToServer(next);
  };

  const handleEnableBackgroundPush = async () => {
    setPushBusy(true);
    try {
      const result = await enableServerPush(reminders);
      setPermission(getNotificationPermission());
      setPushStatus(result.status);
      setStatusMessage(result.message);
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisableBackgroundPush = async () => {
    setPushBusy(true);
    try {
      await disableServerPush();
      const nextStatus = await getWebPushStatus();
      setPushStatus(nextStatus);
      setStatusMessage('Background Web Push paused on this device. Open-tab reminders still work.');
    } finally {
      setPushBusy(false);
    }
  };

  const handleSendTest = async () => {
    setPushBusy(true);
    try {
      if (pushStatus === 'active') {
        const pushed = await sendServerTestPush();
        if (pushed.ok) {
          setStatusMessage('Server Web Push test sent. Delivered via the background service worker.');
          return;
        }
      }

      if (permission !== 'granted') {
        const nextPerm = await requestNotificationPermission();
        setPermission(nextPerm);
        if (nextPerm !== 'granted') {
          setStatusMessage('Allow browser notifications to receive alert tests.');
          return;
        }
      }
      const ok = await sendBrowserNotification({
        title: 'Maloxie Reminder Ready',
        body: 'Rest timers and daily habit check-ins will alert you right on schedule.',
        tag: 'maloxie-test-alert',
      });
      setStatusMessage(
        ok
          ? 'Test notification sent.'
          : 'Unable to display notification in this browser context.'
      );
    } finally {
      setPushBusy(false);
    }
  };

  const toggleReminder = async (id: string) => {
    const target = reminders.find((r) => r.id === id);
    if (!target) return;
    const next = reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
    persist(next);

    if (!target.enabled && pushStatus !== 'active' && pushStatus !== 'unsupported' && pushStatus !== 'blocked') {
      const res = await enableServerPush(next);
      setPermission(getNotificationPermission());
      setPushStatus(res.status);
    }
  };

  const deleteReminder = (id: string) => {
    persist(reminders.filter((r) => r.id !== id));
  };

  const toggleDay = (day: number) => {
    setNewDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTime || newDays.length === 0) {
      setStatusMessage('Please enter a reminder title, choose a time of day, and select at least one repeat day.');
      return;
    }

    const created: HabitReminder = {
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: newTitle.trim().slice(0, 80),
      message:
        newMessage.trim().slice(0, 180) ||
        'Open Maloxie Studio to log your session and keep momentum.',
      time: newTime,
      days: [...newDays].sort((a, b) => a - b),
      enabled: true,
    };
    const next = [created, ...reminders];
    persist(next);

    if (pushStatus === 'permission-needed') {
      const res = await enableServerPush(next);
      setPermission(getNotificationPermission());
      setPushStatus(res.status);
    }

    setNewTitle('');
    setNewMessage('');
    setNewTime('');
    setNewDays([]);
    setStatusMessage(`Scheduled "${created.title}" at ${created.time}.`);
  };

  const handleLoadExampleReminders = () => {
    const starter = DEFAULT_HABIT_REMINDERS.map((r) => ({ ...r }));
    persist(starter);
    setStatusMessage('Starter reminder schedules loaded. Customize or enable whichever ones fit your routine.');
  };

  return (
    <div className="space-y-6">
      {/* Permission & Server Web Push Control Card */}
      <div className="maloxie-block p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <HugeiconsIcon icon={BellDotIcon} size={18} className="text-[#EF5F18]" />
            <h2 className="text-lg font-display font-semibold text-[#261A66]">
              {t.reminders.title}
            </h2>
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border ${
                pushStatus === 'active'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : pushStatus === 'blocked'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-[#261A66]/[0.05] border-[#261A66]/[0.12] text-[#261A66]'
              }`}
            >
              {pushStatus === 'active'
                ? t.reminders.statusActive
                : pushStatus === 'ios-install-required'
                  ? t.reminders.statusIosInstall
                  : pushStatus === 'blocked'
                    ? t.reminders.statusBlocked
                    : pushStatus === 'unsupported'
                      ? t.reminders.statusLocalOnly
                      : t.reminders.statusOff}
            </span>
          </div>
          <p className="text-xs text-[#5B528C] max-w-2xl leading-relaxed">
            {pushStatus === 'active'
              ? 'Server-backed Web Push is active. Scheduled habit check-ins and workout rest timers fire even when the browser is completely closed.'
              : pushStatus === 'ios-install-required'
                ? 'On iPhone and iPad, install Maloxie via Share -> Add to Home Screen to unlock background Web Push when the app is closed.'
                : pushStatus === 'blocked'
                  ? 'Browser notifications are currently blocked. Allow notifications in your browser site settings to receive background alerts.'
                  : pushStatus === 'unsupported'
                    ? 'Background Web Push is unavailable in this browser; audio chimes and open-tab alerts still run.'
                    : 'Enable Background Push so Maloxie delivers scheduled habit reminders and rest timer alerts even when the browser is closed.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(pushStatus === 'permission-needed' || pushStatus === 'inactive') && (
            <MaloxieButton
              variant="primary"
              size="sm"
              disabled={pushBusy}
              onClick={() => void handleEnableBackgroundPush()}
            >
              {pushBusy ? t.reminders.enabling : t.reminders.enableBackgroundPush}
            </MaloxieButton>
          )}
          <MaloxieButton
            variant={pushStatus === 'active' ? 'primary' : 'secondary'}
            size="sm"
            disabled={pushBusy}
            onClick={() => void handleSendTest()}
          >
            {pushStatus === 'active' ? t.reminders.testPush : t.reminders.testAlert}
          </MaloxieButton>
          {pushStatus === 'active' && (
            <MaloxieButton
              variant="subtle"
              size="sm"
              disabled={pushBusy}
              onClick={() => void handleDisableBackgroundPush()}
            >
              {t.reminders.pausePush}
            </MaloxieButton>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl bg-[#F7F6FC] border border-[#261A66]/15 px-4 py-2.5 text-xs text-[#261A66] flex items-center gap-2">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={15} className="text-[#EF5F18]" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Habit Reminder Form */}
        <form
          onSubmit={handleAddReminder}
          className="lg:col-span-5 maloxie-block p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={AlarmClockIcon} size={18} className="text-[#EF5F18]" />
            <h3 className="text-base font-display font-semibold text-[#261A66]">
              {t.reminders.newHabitReminder}
            </h3>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5B528C] mb-1">
              {t.reminders.reminderTitle}
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Afternoon Pull Session"
              required
              maxLength={80}
              className="w-full maloxie-input px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5B528C] mb-1">
              {t.reminders.promptNote}
            </label>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="e.g., Warm up shoulders and beat last week's row volume."
              maxLength={180}
              className="w-full maloxie-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-[#5B528C] mb-1">
                {t.reminders.timeOfDay}
              </label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                required
                className="w-full maloxie-input px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <span className="block text-xs font-medium text-[#5B528C] mb-1">
                {t.reminders.repeatDays}
              </span>
              <div className="flex flex-wrap gap-1">
                {WEEKDAYS.map((w) => {
                  const active = newDays.includes(w.day);
                  return (
                    <button
                      key={w.day}
                      type="button"
                      onClick={() => toggleDay(w.day)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EF5F18] border border-[#EF5F18] text-white font-semibold'
                          : 'bg-[#F7F6FC] border border-[#261A66]/15 text-[#5B528C] hover:text-[#261A66]'
                      }`}
                    >
                      {w.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <MaloxieButton
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
          >
            {t.reminders.addReminder}
          </MaloxieButton>
        </form>

        {/* Saved Reminders List */}
        <div className="lg:col-span-7 space-y-4">
          <VisualGuideCard
            illustration="ai-push"
            kicker={t.guides.aiPushKicker}
            title={t.guides.aiPushTitle}
            description={t.guides.aiPushDesc}
            collapsible
            defaultOpen={reminders.length === 0}
            toggleShowLabel={t.guides.showGuide}
            toggleHideLabel={t.guides.hideGuide}
          />

          {reminders.length === 0 ? (
            <div className="maloxie-block p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#261A66]">{t.guides.emptyRemindersTitle}</p>
              <p className="text-xs text-[#5B528C] max-w-md mx-auto leading-relaxed">
                {t.guides.emptyRemindersDesc}
              </p>
              <MaloxieButton
                variant="secondary"
                size="sm"
                onClick={handleLoadExampleReminders}
              >
                {t.guides.loadExampleReminders}
              </MaloxieButton>
            </div>
          ) : (
            reminders.map((rem) => (
              <div
                key={rem.id}
                className="maloxie-block p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-[#C84608] tabular-nums">
                      {rem.time}
                    </span>
                    <h4 className="text-sm font-display font-semibold text-[#261A66] truncate">
                      {rem.title}
                    </h4>
                  </div>
                  <p className="text-xs text-[#5B528C] leading-relaxed">{rem.message}</p>
                  <div className="flex flex-wrap items-center gap-1 pt-1">
                    {WEEKDAYS.filter((w) => rem.days.includes(w.day)).map((w) => (
                      <span
                        key={w.day}
                        className="rounded-md bg-[#261A66]/[0.05] border border-[#261A66]/[0.12] px-1.5 py-0.5 text-[10px] font-mono text-[#261A66]"
                      >
                        {w.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <MaloxieButton
                    variant={rem.enabled ? 'primary' : 'secondary'}
                    size="xs"
                    onClick={() => void toggleReminder(rem.id)}
                  >
                    {rem.enabled ? t.reminders.active : t.reminders.paused}
                  </MaloxieButton>
                  <MaloxieIconButton
                    variant="subtle"
                    aria-label={`Delete ${rem.title}`}
                    title="Delete reminder"
                    onClick={() => deleteReminder(rem.id)}
                    className="hover:!text-red-600"
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={15} />
                  </MaloxieIconButton>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HabitRemindersPanel;
