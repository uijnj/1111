export type TabId =
  | 'today-checklist'
  | 'schedule-timetable'
  | 'places-geofence'
  | 'items-library'
  | 'settings-history';

export type ScenarioKey = 'school' | 'gym' | 'office';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export type ItemCategory =
  | 'daily'
  | 'learning'
  | 'fitness'
  | 'business'
  | 'tech';

export type CourseFilter = 'all' | 'required' | 'elective' | 'activity';

export type GpsMode = 'smart' | 'precise' | 'saver';

export interface ChecklistItem {
  id: string;
  title: string;
  desc: string;
  locationLabel: string;
  checked: boolean;
  alert?: boolean;
  group: 'essential' | 'context';
}

export interface ScenarioMeta {
  key: ScenarioKey;
  name: string;
  shortLabel: string;
  icon: string;
  headerTitle: string;
  weatherText: string;
  countdownMinutes: number;
  badgeText: string;
  sectionTitle: string;
  items: ChecklistItem[];
}

export interface CourseEvent {
  id: string;
  time: string;
  tag: string;
  category: Exclude<CourseFilter, 'all'>;
  title: string;
  instructor: string;
  location: string;
  icon: string;
  alertActive: boolean;
  geofenceLinked?: boolean;
  linkedScenario?: ScenarioKey;
  items: string[];
}

export interface DaySchedule {
  key: DayKey;
  dayName: string;
  dateNum: string;
  dateText: string;
  isToday: boolean;
  upcomingTitle: string;
  upcomingStatus: string;
  upcomingTime: string;
  upcomingLocation: string;
  geofenceLabel: string;
  syncRate: string;
  requiredPreview: Array<{ name: string; icon: string }>;
  courses: CourseEvent[];
}

export interface GeofencePlace {
  id: string;
  name: string;
  subtitle: string;
  emoji: string;
  badge: string;
  district: string;
  radius: number;
  triggerTiming: 'leave' | 'enter' | 'approach' | 'weekday';
  triggerLabel: string;
  enabled: boolean;
  items: string[];
  mapX: number; // % coordinate for overlay marker
  mapY: number; // % coordinate for overlay marker
  scenarioKey?: ScenarioKey;
}

export interface LibraryItem {
  id: string;
  name: string;
  categories: ItemCategory[];
  primaryCategoryLabel: string;
  boundPlaces: string;
  trackerLabel: string;
  trackerStatus: 'good' | 'alert' | 'manual';
  icon: string;
  hasTracker: boolean;
  battery?: number;
}

export interface TriggerLogEntry {
  id: string;
  timestamp: string;
  locationLabel: string;
  statusLabel: string;
  statusTone: 'primary' | 'neutral' | 'tertiary';
  title: string;
  detail: string;
}

export interface AppSettings {
  gpsMode: GpsMode;
  bufferRadius: number;
  leadTimeMinutes: number;
  soundAlert: boolean;
  voiceReadout: boolean;
  hapticAlert: boolean;
  streakDays: number;
  preventedCount: number;
  protectionRate: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

export interface PackPulseState {
  activeScenario: ScenarioKey;
  essentialItems: ChecklistItem[];
  scenarios: Record<ScenarioKey, ScenarioMeta>;
  schedule: Record<DayKey, DaySchedule>;
  places: GeofencePlace[];
  libraryItems: LibraryItem[];
  historyLogs: TriggerLogEntry[];
  settings: AppSettings;
}
