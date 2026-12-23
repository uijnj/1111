import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellOff,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  GraduationCap,
  MapPin,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  CourseEvent,
  CourseFilter,
  DayKey,
  DaySchedule,
  ScenarioKey,
} from '../types/packpulse';
import { AppIcon } from './Icon';
import { Modal } from './Modal';

interface ScheduleViewProps {
  schedule: Record<DayKey, DaySchedule>;
  onToggleCourseAlert: (day: DayKey, courseId: string) => void;
  onAddCourse: (day: DayKey, course: Omit<CourseEvent, 'id'>) => void;
  onJumpToScenario: (scenario: ScenarioKey) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warning') => void;
}

const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

const WEEK_LABELS: Record<number, { label: string; offsetLabel: string; semester: string }> = {
  [-1]: { label: '上週', offsetLabel: '10月14日 – 10月18日', semester: '113-1 學期 · 第 7 週' },
  0: { label: '本週', offsetLabel: '10月21日 – 10月25日', semester: '113-1 學期 · 第 8 週' },
  1: { label: '下週', offsetLabel: '10月28日 – 11月01日', semester: '113-1 學期 · 第 9 週' },
};

export function ScheduleView({
  schedule,
  onToggleCourseAlert,
  onAddCourse,
  onJumpToScenario,
  onNotify,
}: ScheduleViewProps) {
  const [selectedDay, setSelectedDay] = useState<DayKey>('wed');
  const [mode, setMode] = useState<'timetable' | 'calendar'>('timetable');
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [filter, setFilter] = useState<CourseFilter>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formTime, setFormTime] = useState('14:00 - 15:30');
  const [formLocation, setFormLocation] = useState('');
  const [formInstructor, setFormInstructor] = useState('');
  const [formCategory, setFormCategory] = useState<Exclude<CourseFilter, 'all'>>('required');
  const [formItems, setFormItems] = useState('課本講義, 筆電, 記事本');

  const dayData = schedule[selectedDay];
  const weekMeta = WEEK_LABELS[weekOffset] ?? WEEK_LABELS[0];

  const filteredCourses = dayData.courses.filter(
    (course) => filter === 'all' || course.category === filter
  );

  const handleShiftWeek = (dir: number) => {
    setWeekOffset((prev) => Math.max(-1, Math.min(1, prev + dir)));
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    if (!title) return;

    const tagMap: Record<Exclude<CourseFilter, 'all'>, string> = {
      required: '必修課程',
      elective: '選修課程',
      activity: '自訂活動',
    };

    const parsedItems = formItems
      .split(/[,，、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    onAddCourse(selectedDay, {
      title,
      time: formTime.trim() || '14:00 - 15:30',
      location: formLocation.trim() || '綜合教學大樓',
      instructor: formInstructor.trim() || '個人排程',
      tag: tagMap[formCategory],
      category: formCategory,
      icon: formCategory === 'activity' ? 'event_note' : 'menu_book',
      alertActive: true,
      geofenceLinked: true,
      items: parsedItems.length > 0 ? parsedItems : ['專屬教材', '學生證'],
    });

    setFormTitle('');
    setFormLocation('');
    setFormInstructor('');
    setFormTime('14:00 - 15:30');
    setFormItems('課本講義, 筆電, 記事本');
    setAddModalOpen(false);
  };

  const handleExportIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PackPulse//Schedule//ZH-TW',
      'CALSCALE:GREGORIAN',
    ];
    DAY_ORDER.forEach((dayKey, index) => {
      const dateStr = `202410${21 + index}`;
      schedule[dayKey].courses.forEach((c) => {
        const [startRaw = '09:00', endRaw = '10:30'] = c.time.split('-').map((s) => s.trim());
        const start = startRaw.replace(':', '') + '00';
        const end = endRaw.replace(':', '') + '00';
        lines.push(
          'BEGIN:VEVENT',
          `UID:${c.id}@packpulse.app`,
          `DTSTART:${dateStr}T${start}`,
          `DTEND:${dateStr}T${end}`,
          `SUMMARY:${c.title}`,
          `LOCATION:${c.location}`,
          `DESCRIPTION:必備物品：${c.items.join('、')}`,
          'END:VEVENT'
        );
      });
    });
    lines.push('END:VCALENDAR');

    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'packpulse-schedule.ics';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('已匯出本週課表 (packpulse-schedule.ics)', 'success');
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      {/* Top Toolbar: Mode Switch + Semester Text */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-surface-container rounded-xl">
          <button
            type="button"
            onClick={() => setMode('timetable')}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'timetable'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            課表模式
          </button>
          <button
            type="button"
            onClick={() => setMode('calendar')}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'calendar'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            整週總覽
          </button>
        </div>

        <span className="text-[13px] font-medium text-on-surface-variant tabular-nums">
          {weekMeta.semester}
        </span>
      </div>

      {/* Main Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left: Weekly Strip & Upcoming Overview */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-on-surface">
                <Calendar className="w-[18px] h-[18px] text-primary" />
                <span className="text-[14.5px] font-bold tabular-nums">
                  2024年 {dayData.dateText}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleShiftWeek(-1)}
                  disabled={weekOffset === -1}
                  aria-label="上一週"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[12px] font-semibold text-on-surface-variant min-w-[34px] text-center">
                  {weekMeta.label}
                </span>
                <button
                  type="button"
                  onClick={() => handleShiftWeek(1)}
                  disabled={weekOffset === 1}
                  aria-label="下一週"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {DAY_ORDER.map((key) => {
                const d = schedule[key];
                const active = key === selectedDay;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDay(key)}
                    className={`min-h-[68px] flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-85 whitespace-nowrap">
                      {d.isToday ? '今日' : d.dayName}
                    </span>
                    <span className="text-[18px] font-bold mt-0.5 tabular-nums">{d.dateNum}</span>
                    <span className={`text-[10px] mt-0.5 tabular-nums ${active ? 'text-primary-fixed' : 'text-outline'}`}>
                      {d.courses.length} 堂
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Smart Departure Overview Card */}
          <section className="rounded-2xl bg-surface-container-lowest p-5 shadow-sm flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-semibold text-tertiary">{dayData.upcomingStatus}</span>
              <span className="inline-flex items-center gap-1 text-on-surface-variant">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                {dayData.geofenceLabel}
              </span>
            </div>

            <div>
              <h3 className="text-[19px] font-bold text-on-surface tracking-tight">
                {dayData.upcomingTitle}
              </h3>
              <p className="text-[13.5px] text-on-surface-variant mt-1 tabular-nums">
                <span className="font-semibold text-primary">{dayData.upcomingTime}</span>
                <span className="mx-2 text-outline-variant">·</span>
                <span>{dayData.upcomingLocation}</span>
              </p>
            </div>

            <div className="bg-surface-container-low rounded-xl p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-bold text-on-surface">
                  行前裝備清單 ({dayData.requiredPreview.length} 件)
                </span>
                <span className="font-semibold text-primary">{dayData.syncRate}</span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[13px] text-on-surface">
                {dayData.requiredPreview.map((item) => (
                  <span key={item.name} className="inline-flex items-center gap-1.5">
                    <AppIcon name={item.icon} className="w-3.5 h-3.5 text-primary" />
                    {item.name}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJumpToScenario('school')}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-secondary-container/60 hover:bg-secondary-container text-on-secondary-fixed text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>帶入今日檢查清單</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          {/* Sync Actions */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="w-full min-h-[48px] bg-primary hover:bg-primary-container text-on-primary rounded-xl text-[14.5px] font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              新增課程或自訂活動
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onNotify('已完成模擬同步：Google Calendar 行程已與 PackPulse 核對。', 'success')
                }
                className="min-h-[44px] bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant rounded-xl text-[12.5px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer px-3"
              >
                <RefreshCw className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">同步行事曆</span>
              </button>
              <button
                type="button"
                onClick={handleExportIcs}
                className="min-h-[44px] bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant rounded-xl text-[12.5px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer px-3"
              >
                <Download className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">匯出課表 .ics</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Course Stream or Full Week Overview */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {mode === 'timetable' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-[17px] font-bold text-on-surface">
                    {dayData.isToday ? '今日課程與活動' : `${dayData.dateText} 課程與活動`}
                  </h2>
                  <span className="text-[12.5px] text-on-surface-variant tabular-nums">
                    · {filteredCourses.length} 堂
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-surface-container p-1 rounded-xl overflow-x-auto no-scrollbar">
                  {(
                    [
                      ['all', '全部'],
                      ['required', '必修'],
                      ['elective', '選修'],
                      ['activity', '活動'],
                    ] as Array<[CourseFilter, string]>
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFilter(val)}
                      className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        filter === val
                          ? 'bg-surface-container-lowest text-primary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="rounded-2xl bg-surface-container-lowest p-10 text-center shadow-sm">
                  <p className="text-[15px] font-semibold text-on-surface">目前篩選條件下無課程</p>
                  <p className="text-[13px] text-on-surface-variant mt-1">
                    可切換至「全部」或新增此日的自訂活動。
                  </p>
                </div>
              ) : (
                <div className="relative flex flex-col gap-3.5">
                  <div
                    className="hidden sm:block absolute left-[19px] top-8 bottom-8 w-px bg-outline-variant/50"
                    aria-hidden="true"
                  />
                  {filteredCourses.map((course) => (
                    <div key={course.id} className="relative flex gap-3.5 items-start">
                      <div
                        className={`hidden sm:flex w-10 h-10 rounded-full items-center justify-center shrink-0 z-10 shadow-sm mt-3 ${
                          course.category === 'activity'
                            ? 'bg-tertiary-container text-on-tertiary-container'
                            : course.alertActive
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        <AppIcon name={course.icon} className="w-[18px] h-[18px]" />
                      </div>

                      <article className="flex-1 min-w-0 bg-surface-container-lowest rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px]">
                              <span className="font-bold text-primary tabular-nums">
                                {course.time}
                              </span>
                              <span className="text-outline-variant" aria-hidden="true">·</span>
                              <span className="font-medium text-on-surface-variant">
                                {course.tag}
                              </span>
                              {!course.alertActive && (
                                <>
                                  <span className="text-outline-variant" aria-hidden="true">·</span>
                                  <span className="text-outline">提醒暫停</span>
                                </>
                              )}
                            </div>
                            <h3 className="text-[16.5px] font-bold text-on-surface mt-1 leading-snug">
                              {course.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleCourseAlert(selectedDay, course.id)}
                            aria-label={course.alertActive ? '暫停課程提醒' : '開啟課程提醒'}
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              course.alertActive
                                ? 'bg-secondary-container/70 text-primary hover:bg-secondary-container'
                                : 'bg-surface-container-low text-outline hover:text-on-surface'
                            }`}
                          >
                            {course.alertActive ? (
                              <Bell className="w-[18px] h-[18px]" />
                            ) : (
                              <BellOff className="w-[18px] h-[18px]" />
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-on-surface-variant">
                          <span className="inline-flex items-center gap-1.5">
                            <GraduationCap className="w-4 h-4 text-outline" />
                            {course.instructor}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-outline" />
                            {course.location}
                          </span>
                          {course.geofenceLinked && (
                            <span className="inline-flex items-center gap-1 text-primary font-semibold">
                              <MapPin className="w-3.5 h-3.5" />
                              圍欄連動
                            </span>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-on-surface-variant">
                            <span className="font-semibold text-on-surface">
                              必備 ({course.items.length})：
                            </span>
                            <span>{course.items.join(' · ')}</span>
                          </div>
                          {course.linkedScenario && (
                            <button
                              type="button"
                              onClick={() => onJumpToScenario(course.linkedScenario!)}
                              className="text-primary font-semibold hover:underline whitespace-nowrap cursor-pointer"
                            >
                              前往檢查
                            </button>
                          )}
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* Full Week Overview Grid */
            <div className="bg-surface-container-lowest rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[17px] font-bold text-on-surface">
                  整週課表與裝備連動總覽
                </h2>
                <span className="text-[12.5px] text-on-surface-variant tabular-nums">
                  {weekMeta.offsetLabel}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {DAY_ORDER.map((dayKey) => {
                  const d = schedule[dayKey];
                  const active = dayKey === selectedDay;
                  return (
                    <div
                      key={dayKey}
                      className={`rounded-xl p-3.5 flex flex-col gap-2.5 transition-colors ${
                        active ? 'bg-secondary-container/40' : 'bg-surface-container-low'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDay(dayKey);
                          setMode('timetable');
                        }}
                        className="flex items-center justify-between text-left cursor-pointer group"
                      >
                        <div>
                          <span className="text-[14px] font-bold text-on-surface group-hover:text-primary transition-colors">
                            {d.dayName} · 10/{d.dateNum}
                          </span>
                          {d.isToday && (
                            <span className="ml-2 text-[11.5px] font-semibold text-primary">
                              今日
                            </span>
                          )}
                        </div>
                        <span className="text-[12px] text-on-surface-variant tabular-nums">
                          {d.courses.length} 堂
                        </span>
                      </button>
                      <div className="flex flex-col gap-2">
                        {d.courses.map((c) => (
                          <div
                            key={c.id}
                            className="bg-surface-container-lowest rounded-lg p-2.5 flex flex-col gap-0.5"
                          >
                            <span className="text-[11.5px] font-semibold text-primary tabular-nums">
                              {c.time}
                            </span>
                            <span className="text-[13px] font-semibold text-on-surface truncate">
                              {c.title.split('(')[0].trim()}
                            </span>
                            <span className="text-[11.5px] text-on-surface-variant truncate">
                              {c.location}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Automation Note */}
          <div className="bg-surface-container-low rounded-2xl p-4 flex flex-col gap-1">
            <h3 className="text-[14px] font-bold text-on-surface">課表與出發提醒自動連動</h3>
            <p className="text-[13px] leading-relaxed text-on-surface-variant">
              PackPulse 依據課表即時時段，將於出發前 15 分鐘自動將所需課本與器材帶入「今日檢查」，並透過地理圍欄確保不遺漏物品。
            </p>
          </div>
        </div>
      </div>

      {/* Add Course Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title={`新增${dayData.dayName}課程或活動`}
        subtitle="新增後將自動啟用出發提醒與必備物品連動。"
      >
        <form onSubmit={handleCreateCourse} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="course-title" className="text-[13px] font-semibold text-on-surface">
              課程或活動名稱
            </label>
            <input
              id="course-title"
              type="text"
              required
              autoFocus
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="例如：行動應用開發實務"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="course-time" className="text-[13px] font-semibold text-on-surface">
                時段
              </label>
              <input
                id="course-time"
                type="text"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                placeholder="14:00 - 15:30"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="course-category" className="text-[13px] font-semibold text-on-surface">
                類型
              </label>
              <select
                id="course-category"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as Exclude<CourseFilter, 'all'>)}
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="required">必修課程</option>
                <option value="elective">選修課程</option>
                <option value="activity">活動 / 運動 / 社團</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="course-location" className="text-[13px] font-semibold text-on-surface">
                教室或地點
              </label>
              <input
                id="course-location"
                type="text"
                value={formLocation}
                onChange={(e) => setFormLocation(e.target.value)}
                placeholder="工學院 405 實驗室"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="course-instructor" className="text-[13px] font-semibold text-on-surface">
                授課教師 / 備註
              </label>
              <input
                id="course-instructor"
                type="text"
                value={formInstructor}
                onChange={(e) => setFormInstructor(e.target.value)}
                placeholder="個人排程"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="course-items" className="text-[13px] font-semibold text-on-surface">
              連動必備品（以逗號分隔）
            </label>
            <input
              id="course-items"
              type="text"
              value={formItems}
              onChange={(e) => setFormItems(e.target.value)}
              placeholder="課本講義, 筆電, 記事本"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="h-11 px-4 rounded-xl text-[14px] font-semibold text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold transition-colors cursor-pointer"
            >
              儲存課程
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
