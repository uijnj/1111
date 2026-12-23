import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Navigation,
  Package,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AppSettings,
  CourseEvent,
  DayKey,
  GeofencePlace,
  LibraryItem,
  PackPulseState,
  ScenarioKey,
  TabId,
  ToastMessage,
} from './types/packpulse';
import { APP_LOGO_SRC, INITIAL_STATE, STORAGE_KEY } from './data/seedData';
import { ToastHost } from './components/ToastHost';
import { Modal } from './components/Modal';
import { TodayView } from './components/TodayView';
import { ScheduleView } from './components/ScheduleView';
import { PlacesView } from './components/PlacesView';
import { LibraryView } from './components/LibraryView';
import { SettingsView } from './components/SettingsView';

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  subtitle: string;
  icon: typeof CheckCircle2;
}> = [
  {
    id: 'today-checklist',
    label: '今日檢查',
    subtitle: '出發前必備物品確認',
    icon: CheckCircle2,
  },
  {
    id: 'schedule-timetable',
    label: '課表行事曆',
    subtitle: '課程時段與裝備自動連動',
    icon: CalendarDays,
  },
  {
    id: 'places-geofence',
    label: '地點情境',
    subtitle: '台北地理圍欄守護規則',
    icon: MapPin,
  },
  {
    id: 'items-library',
    label: '物品庫',
    subtitle: '個人常備物與防丟器管理',
    icon: Package,
  },
  {
    id: 'settings-history',
    label: '提醒設定',
    subtitle: '防護月報、定位與紀錄',
    icon: SlidersHorizontal,
  },
];

function loadInitialState(): PackPulseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PackPulseState>;
    if (!parsed || !parsed.scenarios || !parsed.schedule || !parsed.settings) {
      return INITIAL_STATE;
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
      scenarios: { ...INITIAL_STATE.scenarios, ...parsed.scenarios },
      schedule: { ...INITIAL_STATE.schedule, ...parsed.schedule },
      settings: { ...INITIAL_STATE.settings, ...parsed.settings },
    };
  } catch {
    return INITIAL_STATE;
  }
}

function formatNowTime(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `今天 ${h}:${m}`;
}

export default function App() {
  const [state, setState] = useState<PackPulseState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<TabId>('today-checklist');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: String(Date.now()), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];
  const activeScenarioMeta = state.scenarios[state.activeScenario];
  const totalTodayItems = state.essentialItems.length + activeScenarioMeta.items.length;
  const uncheckedTodayCount =
    state.essentialItems.filter((i) => !i.checked).length +
    activeScenarioMeta.items.filter((i) => !i.checked).length;
  const activePlaceCount = state.places.filter((p) => p.enabled).length;

  // --- Handlers: Today Checklist ---
  const handleToggleChecklistItem = (group: 'essential' | 'context', itemId: string) => {
    setState((prev) => {
      if (group === 'essential') {
        return {
          ...prev,
          essentialItems: prev.essentialItems.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          ),
        };
      }
      const key = prev.activeScenario;
      return {
        ...prev,
        scenarios: {
          ...prev.scenarios,
          [key]: {
            ...prev.scenarios[key],
            items: prev.scenarios[key].items.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item
            ),
          },
        },
      };
    });
  };

  const handleSwitchScenario = (key: ScenarioKey) => {
    setState((prev) => ({ ...prev, activeScenario: key }));
    showToast(`情境已切換至：${state.scenarios[key].name}，專屬清單已載入。`, 'info');
  };

  const handleAddChecklistItem = (
    title: string,
    desc: string,
    group: 'essential' | 'context'
  ) => {
    const newItem = {
      id: `item-${Date.now()}`,
      title,
      desc,
      locationLabel: '待收納',
      checked: false,
      alert: true,
      group,
    };
    setState((prev) => {
      if (group === 'essential') {
        return { ...prev, essentialItems: [...prev.essentialItems, newItem] };
      }
      const key = prev.activeScenario;
      return {
        ...prev,
        scenarios: {
          ...prev.scenarios,
          [key]: {
            ...prev.scenarios[key],
            items: [...prev.scenarios[key].items, newItem],
          },
        },
      };
    });
    showToast(`已加入「${title}」至今日檢查清單。`, 'success');
  };

  const handleRemoveContextItem = (itemId: string) => {
    setState((prev) => {
      const key = prev.activeScenario;
      return {
        ...prev,
        scenarios: {
          ...prev.scenarios,
          [key]: {
            ...prev.scenarios[key],
            items: prev.scenarios[key].items.filter((i) => i.id !== itemId),
          },
        },
      };
    });
    showToast('已從情境清單移除該物品。', 'info');
  };

  const handleResetChecklist = () => {
    setState((prev) => {
      const key = prev.activeScenario;
      return {
        ...prev,
        essentialItems: prev.essentialItems.map((i) => ({ ...i, checked: false })),
        scenarios: {
          ...prev.scenarios,
          [key]: {
            ...prev.scenarios[key],
            items: prev.scenarios[key].items.map((i) => ({ ...i, checked: false })),
          },
        },
      };
    });
    showToast('已重設今日勾選狀態，準備重新確認。', 'info');
  };

  const handleDepart = () => {
    if (uncheckedTodayCount > 0) {
      showToast(`還有 ${uncheckedTodayCount} 件物品尚未確認，建議檢查後再安心啟程。`, 'warning');
      return;
    }

    const logEntry = {
      id: `log-${Date.now()}`,
      timestamp: formatNowTime(),
      locationLabel: `出發前往「${activeScenarioMeta.name}」`,
      statusLabel: '全數帶齊',
      statusTone: 'primary' as const,
      title: `已完成出發前 ${totalTodayItems} 件物品核對`,
      detail: '已啟動電子圍欄背景守護，祝行程順利',
    };

    setState((prev) => ({
      ...prev,
      historyLogs: [logEntry, ...prev.historyLogs],
      settings: {
        ...prev.settings,
        preventedCount: prev.settings.preventedCount + 1,
        streakDays: prev.settings.streakDays + 1,
      },
    }));

    showToast('物品全數備齊，已啟動電子圍欄追蹤並寫入出發紀錄。', 'success');
  };

  // --- Handlers: Schedule ---
  const handleToggleCourseAlert = (day: DayKey, courseId: string) => {
    let toggledTitle = '';
    let nextActive = true;
    setState((prev) => {
      const dayCourses = prev.schedule[day].courses.map((c) => {
        if (c.id === courseId) {
          toggledTitle = c.title.split('(')[0].trim();
          nextActive = !c.alertActive;
          return { ...c, alertActive: nextActive };
        }
        return c;
      });
      return {
        ...prev,
        schedule: {
          ...prev.schedule,
          [day]: { ...prev.schedule[day], courses: dayCourses },
        },
      };
    });
    showToast(
      nextActive ? `已開啟「${toggledTitle}」出門提醒。` : `已暫停「${toggledTitle}」提醒。`,
      nextActive ? 'success' : 'info'
    );
  };

  const handleAddCourse = (day: DayKey, course: Omit<CourseEvent, 'id'>) => {
    const created: CourseEvent = {
      ...course,
      id: `c-custom-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: {
          ...prev.schedule[day],
          courses: [...prev.schedule[day].courses, created],
        },
      },
    }));
    showToast(`已新增「${course.title}」並開啟提醒。`, 'success');
  };

  // --- Handlers: Places ---
  const handleTogglePlace = (placeId: string) => {
    let placeName = '';
    let nextEnabled = true;
    setState((prev) => ({
      ...prev,
      places: prev.places.map((p) => {
        if (p.id === placeId) {
          placeName = p.name;
          nextEnabled = !p.enabled;
          return { ...p, enabled: nextEnabled };
        }
        return p;
      }),
    }));
    showToast(
      nextEnabled ? `已啟用「${placeName}」圍欄守護。` : `已暫停「${placeName}」圍欄守護。`,
      nextEnabled ? 'success' : 'info'
    );
  };

  const handleSavePlace = (
    payload: Omit<GeofencePlace, 'id' | 'mapX' | 'mapY'>,
    existingId?: string
  ) => {
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          places: prev.places.map((p) =>
            p.id === existingId ? { ...p, ...payload } : p
          ),
        };
      }
      const nextOffset = prev.places.length;
      const newPlace: GeofencePlace = {
        ...payload,
        id: `place-${Date.now()}`,
        mapX: 38 + ((nextOffset * 9) % 28),
        mapY: 38 + ((nextOffset * 11) % 34),
      };
      return { ...prev, places: [...prev.places, newPlace] };
    });
    showToast(
      existingId ? `已更新「${payload.name}」圍欄規則。` : `已新增「${payload.name}」守護地點。`,
      'success'
    );
  };

  const handleDeletePlace = (placeId: string) => {
    setState((prev) => ({
      ...prev,
      places: prev.places.filter((p) => p.id !== placeId),
    }));
    showToast('已刪除該地理圍欄規則。', 'info');
  };

  // --- Handlers: Library ---
  const handleAddLibraryItem = (item: Omit<LibraryItem, 'id'>) => {
    const created: LibraryItem = {
      ...item,
      id: `lib-${Date.now()}`,
    };
    setState((prev) => ({ ...prev, libraryItems: [created, ...prev.libraryItems] }));
    showToast(`已將「${item.name}」加入物品庫。`, 'success');
  };

  const handleDeleteLibraryItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      libraryItems: prev.libraryItems.filter((i) => i.id !== itemId),
    }));
    showToast('已從物品庫移除該物品。', 'info');
  };

  const handleSendToToday = (item: LibraryItem) => {
    setState((prev) => {
      const key = prev.activeScenario;
      const exists = prev.scenarios[key].items.some((i) => i.title === item.name);
      if (exists) return prev;
      return {
        ...prev,
        scenarios: {
          ...prev.scenarios,
          [key]: {
            ...prev.scenarios[key],
            items: [
              ...prev.scenarios[key].items,
              {
                id: `chk-lib-${Date.now()}`,
                title: item.name,
                desc: `${item.boundPlaces} · 從物品庫加入`,
                locationLabel: '待收納',
                checked: false,
                alert: false,
                group: 'context',
              },
            ],
          },
        },
      };
    });
    showToast(`已將「${item.name}」加入今日檢查清單。`, 'success');
  };

  // --- Handlers: Settings & History ---
  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleSimulateTrigger = () => {
    const pendingTitles = [
      ...state.essentialItems.filter((i) => !i.checked).map((i) => i.title.split(' ')[0]),
      ...activeScenarioMeta.items.filter((i) => !i.checked).map((i) => i.title.split(' ')[0]),
    ];
    const log = {
      id: `log-sim-${Date.now()}`,
      timestamp: formatNowTime(),
      locationLabel: '模擬離開「台北住家」',
      statusLabel: pendingTitles.length > 0 ? '成功攔截' : '全數帶齊',
      statusTone: pendingTitles.length > 0 ? ('tertiary' as const) : ('primary' as const),
      title:
        pendingTitles.length > 0
          ? `提醒補拿：${pendingTitles.slice(0, 3).join('、')}`
          : '測試完成：所有隨身物品皆已確認',
      detail: `圍欄半徑 ${state.settings.bufferRadius}m · 已觸發模擬推播`,
    };
    setState((prev) => ({
      ...prev,
      historyLogs: [log, ...prev.historyLogs],
      settings: {
        ...prev.settings,
        preventedCount: prev.settings.preventedCount + 1,
      },
    }));

    if (
      state.settings.voiceReadout &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          pendingTitles.length > 0
            ? `即將離開住家，請記得確認${pendingTitles.slice(0, 2).join('與')}`
            : '所有隨身物品已備齊，可以安心出發。'
        );
        utter.lang = 'zh-TW';
        utter.rate = 1.05;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore if browser blocks speech
      }
    }

    showToast(
      pendingTitles.length > 0
        ? `圍欄測試觸發：尚有 ${pendingTitles.length} 件待確認物品。`
        : '圍欄測試完成：所有物品均已備齊。',
      pendingTitles.length > 0 ? 'warning' : 'success'
    );
  };

  const handleClearHistory = () => {
    setState((prev) => ({ ...prev, historyLogs: [] }));
    showToast('已清空提醒觸發紀錄。', 'info');
  };

  const handleJumpToScenario = (scenario: ScenarioKey) => {
    setState((prev) => ({ ...prev, activeScenario: scenario }));
    setActiveTab('today-checklist');
    showToast(`已切換至「${state.scenarios[scenario].name}」檢查清單。`, 'info');
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      <ToastHost toast={toast} onDismiss={() => setToast(null)} />

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 bg-surface-container-lowest border-r border-outline-variant/25 sticky top-0 h-screen px-4 py-6 justify-between">
        <div className="flex flex-col gap-7">
          <div className="flex items-center gap-3 px-2">
            {!logoFailed ? (
              <img
                src={APP_LOGO_SRC}
                alt="PackPulse"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-9 h-9 rounded-xl object-cover bg-surface-container-low shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">
                P
              </div>
            )}
            <span className="text-[20px] font-extrabold text-primary tracking-tight whitespace-nowrap">
              PackPulse
            </span>
          </div>

          <nav className="flex flex-col gap-1" aria-label="主要導覽">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-secondary-container/70 text-primary font-bold'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-[19px] h-[19px] shrink-0" />
                    <span className="text-[14.5px] whitespace-nowrap truncate">{item.label}</span>
                  </div>
                  {item.id === 'today-checklist' && uncheckedTodayCount > 0 && (
                    <span className="text-[12px] font-bold text-error tabular-nums shrink-0">
                      {uncheckedTodayCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl bg-surface-container-low p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-on-surface">
            <Navigation className="w-4 h-4 text-primary shrink-0" />
            <span>台北市 · 住家範圍內</span>
          </div>
          <p className="text-[12px] text-on-surface-variant tabular-nums">
            {activePlaceCount} 個地理圍欄守護中 · 連續 {state.settings.streakDays} 天零遺漏
          </p>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar (compact single-row) */}
        <header className="lg:hidden sticky top-0 z-40 h-14 pt-safe bg-surface/90 backdrop-blur-xl border-b border-outline-variant/20 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {!logoFailed ? (
              <img
                src={APP_LOGO_SRC}
                alt="PackPulse"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-7 h-7 rounded-lg object-cover shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center text-[13px] font-bold shrink-0">
                P
              </div>
            )}
            <span className="text-[17px] font-extrabold text-primary tracking-tight whitespace-nowrap shrink-0">
              PackPulse
            </span>
          </div>

          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label="查看提醒通知"
            className="w-10 h-10 -mr-1.5 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer shrink-0"
          >
            <Bell className="w-5 h-5" />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-24 lg:py-8">
          <div className="flex items-end justify-between gap-4 mb-5 lg:mb-6">
            <div>
              <h1 className="text-[24px] sm:text-[28px] font-extrabold text-on-surface tracking-tight">
                {currentNav.label}
              </h1>
              <p className="text-[13.5px] text-on-surface-variant mt-0.5">
                {currentNav.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="查看提醒通知"
              className="hidden lg:inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-surface-container-lowest hover:bg-surface-container text-on-surface text-[13.5px] font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <Bell className="w-4 h-4 text-primary" />
              <span>提醒通知</span>
            </button>
          </div>

          {activeTab === 'today-checklist' && (
            <TodayView
              activeScenario={state.activeScenario}
              essentialItems={state.essentialItems}
              scenarios={state.scenarios}
              onToggleItem={handleToggleChecklistItem}
              onSwitchScenario={handleSwitchScenario}
              onAddItem={handleAddChecklistItem}
              onRemoveContextItem={handleRemoveContextItem}
              onResetChecklist={handleResetChecklist}
              onDepart={handleDepart}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'schedule-timetable' && (
            <ScheduleView
              schedule={state.schedule}
              onToggleCourseAlert={handleToggleCourseAlert}
              onAddCourse={handleAddCourse}
              onJumpToScenario={handleJumpToScenario}
              onNotify={showToast}
            />
          )}

          {activeTab === 'places-geofence' && (
            <PlacesView
              places={state.places}
              onTogglePlace={handleTogglePlace}
              onSavePlace={handleSavePlace}
              onDeletePlace={handleDeletePlace}
              onJumpToScenario={handleJumpToScenario}
              onNotify={showToast}
            />
          )}

          {activeTab === 'items-library' && (
            <LibraryView
              items={state.libraryItems}
              activePlaceCount={activePlaceCount}
              onAddItem={handleAddLibraryItem}
              onDeleteItem={handleDeleteLibraryItem}
              onSendToToday={handleSendToToday}
            />
          )}

          {activeTab === 'settings-history' && (
            <SettingsView
              settings={state.settings}
              historyLogs={state.historyLogs}
              onUpdateSettings={handleUpdateSettings}
              onSimulateTrigger={handleSimulateTrigger}
              onClearHistory={handleClearHistory}
              onNotify={showToast}
            />
          )}
        </main>

        {/* Mobile Bottom 5-Tab Navigation Bar */}
        <nav
          aria-label="底部主導覽"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-container-lowest/95 backdrop-blur-xl border-t border-outline-variant/20 shadow-[0_-6px_20px_-6px_rgba(15,23,42,0.08)]"
        >
          <div className="grid grid-cols-5 h-16 px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-primary font-bold' : 'text-on-surface-variant font-medium'
                  }`}
                >
                  <Icon className={`w-[21px] h-[21px] ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                  <span className="text-[10.5px] leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Notifications Drawer / Modal */}
      <Modal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="最新提醒通知"
        subtitle={`目前位置：台北市大安區 · ${uncheckedTodayCount > 0 ? `尚有 ${uncheckedTodayCount} 件待確認` : '所有物品已備齊'}`}
      >
        <div className="flex flex-col gap-3">
          {state.historyLogs.length === 0 ? (
            <p className="text-[14px] text-on-surface-variant py-6 text-center">
              目前暫無新通知，各項裝備狀態正常。
            </p>
          ) : (
            state.historyLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="p-3.5 rounded-xl bg-surface-container-low">
                <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
                  <span className="tabular-nums">{log.timestamp}</span>
                  <span className="font-semibold text-primary">{log.statusLabel}</span>
                </div>
                <div className="text-[14.5px] font-bold text-on-surface mt-1">{log.title}</div>
                <div className="text-[12.5px] text-on-surface-variant mt-0.5">{log.detail}</div>
              </div>
            ))
          )}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setActiveTab('settings-history');
              }}
              className="h-10 px-4 rounded-xl bg-secondary-container/70 text-primary text-[13.5px] font-semibold cursor-pointer"
            >
              前往提醒設定與紀錄
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
