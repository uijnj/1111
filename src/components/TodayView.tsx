import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sun,
  Timer,
  Trash2,
  Verified,
} from 'lucide-react';
import {
  ChecklistItem,
  ScenarioKey,
  ScenarioMeta,
  TabId,
} from '../types/packpulse';
import { AppIcon } from './Icon';
import { Modal } from './Modal';

interface TodayViewProps {
  activeScenario: ScenarioKey;
  essentialItems: ChecklistItem[];
  scenarios: Record<ScenarioKey, ScenarioMeta>;
  onToggleItem: (group: 'essential' | 'context', itemId: string) => void;
  onSwitchScenario: (key: ScenarioKey) => void;
  onAddItem: (title: string, desc: string, group: 'essential' | 'context') => void;
  onRemoveContextItem: (itemId: string) => void;
  onResetChecklist: () => void;
  onDepart: () => void;
  onNavigate: (tab: TabId) => void;
}

export function TodayView({
  activeScenario,
  essentialItems,
  scenarios,
  onToggleItem,
  onSwitchScenario,
  onAddItem,
  onRemoveContextItem,
  onResetChecklist,
  onDepart,
  onNavigate,
}: TodayViewProps) {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newGroup, setNewGroup] = useState<'context' | 'essential'>('context');

  const scenario = scenarios[activeScenario];
  const allItems = [...essentialItems, ...scenario.items];
  const checkedCount = allItems.filter((item) => item.checked).length;
  const totalCount = allItems.length;
  const remainingCount = totalCount - checkedCount;
  const percent = totalCount === 0 ? 0 : Math.round((checkedCount / totalCount) * 100);
  const allReady = totalCount > 0 && checkedCount === totalCount;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onAddItem(trimmed, newDesc.trim() || '已手動加入今日出發檢查', newGroup);
    setNewTitle('');
    setNewDesc('');
    setNewGroup('context');
    setAddModalOpen(false);
  };

  return (
    <div className="animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Left Column: Departure Context, Progress & Route Switcher */}
      <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-8">
        {/* Ambient Departure & Geofence Card */}
        <section className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-on-surface min-w-0">
              <Compass className="w-[18px] h-[18px] text-primary shrink-0" />
              <span className="text-[14px] font-semibold truncate">目前位置：台北住家</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-error tabular-nums whitespace-nowrap shrink-0">
              <Timer className="w-3.5 h-3.5" />
              出發倒數 {scenario.countdownMinutes} 分
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('schedule-timetable')}
            className="w-full text-left bg-surface-container-low hover:bg-surface-container rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <AppIcon name={scenario.icon} className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[12px] text-on-surface-variant font-medium">下一站行程</span>
                <span className="text-[16px] font-bold text-on-surface truncate">
                  {scenario.headerTitle}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>

          <div className="flex items-center justify-between gap-3 text-[13px] pt-0.5">
            <div className="flex items-center gap-1.5 text-on-surface-variant min-w-0">
              <Sun className="w-4 h-4 text-tertiary shrink-0" />
              <span className="truncate">{scenario.weatherText}</span>
            </div>
            <div className="inline-flex items-center gap-1 text-primary font-semibold whitespace-nowrap shrink-0">
              <Verified className="w-4 h-4" />
              <span>定位自動觸發</span>
            </div>
          </div>
        </section>

        {/* Circular Progress Hero Card */}
        <section
          className={`rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4 transition-colors duration-200 ${
            allReady
              ? 'bg-tertiary-fixed/40'
              : 'bg-surface-container-lowest'
          }`}
        >
          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
            <span
              className={`text-[12px] font-bold tracking-wide ${
                allReady ? 'text-tertiary' : 'text-primary'
              }`}
            >
              {allReady ? '所有物品已備齊，隨時出發' : '即將備齊，安心出門'}
            </span>
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className={`text-[34px] leading-none font-extrabold ${allReady ? 'text-tertiary' : 'text-primary'}`}>
                {checkedCount}
              </span>
              <span className="text-[18px] font-semibold text-on-surface-variant">
                / {totalCount} 件
              </span>
            </div>
            <p className="text-[13.5px] text-on-surface-variant leading-snug">
              {allReady
                ? '全數檢查完畢，可以放鬆啟程。'
                : `只剩 ${remainingCount} 件物品即可無憂啟程`}
            </p>
          </div>

          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                strokeWidth="7"
                className="text-surface-container-high"
                stroke="currentColor"
              />
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={`transition-all duration-300 ease-out ${
                  allReady ? 'text-tertiary-container' : 'text-primary'
                }`}
                stroke="currentColor"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[16px] font-extrabold text-on-surface tabular-nums">
                {percent}%
              </span>
            </div>
          </div>
        </section>

        {/* Scenario Switcher */}
        <section className="rounded-2xl bg-surface-container-low p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold text-on-surface">臨時變更行程？</span>
            <span className="text-[12px] text-on-surface-variant">即時重整專屬物品</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
            {(['school', 'gym', 'office'] as ScenarioKey[]).map((key) => {
              const meta = scenarios[key];
              const active = key === activeScenario;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSwitchScenario(key)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AppIcon name={meta.icon} className="w-4 h-4 shrink-0" />
                    <span className="text-[13.5px] font-semibold truncate">{meta.shortLabel}</span>
                  </div>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Primary Departure Action (desktop placement stays handy in left rail) */}
        <div className="hidden lg:flex flex-col gap-2">
          <button
            type="button"
            onClick={onDepart}
            className={`w-full min-h-[50px] px-5 py-3.5 rounded-xl text-[15px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer ${
              allReady
                ? 'bg-tertiary-container hover:bg-tertiary text-on-tertiary-container'
                : 'bg-primary hover:bg-primary-container text-on-primary'
            }`}
          >
            {allReady ? <CheckCircle2 className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            <span className="tabular-nums">
              {allReady
                ? `所有物品已備齊，安心出發 (${checkedCount}/${totalCount})`
                : `即刻出發 · 檢查確認 (${checkedCount}/${totalCount})`}
            </span>
          </button>
          <p className="text-center text-[12.5px] text-on-surface-variant">
            步出住家電子圍欄時將進行二次推播確認
          </p>
        </div>
      </div>

      {/* Right Column: Checklist Sections */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        {/* Daily Essentials */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-bold text-on-surface">日常三大必備</h2>
              <span className="text-[12px] text-on-surface-variant tabular-nums">
                · {essentialItems.filter((i) => i.checked).length}/{essentialItems.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onResetChecklist}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-on-surface-variant hover:text-primary px-2 py-1.5 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重設勾選
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {essentialItems.map((item) => (
              <ChecklistRow
                key={item.id}
                item={item}
                onToggle={() => onToggleItem('essential', item.id)}
              />
            ))}
          </div>
        </section>

        {/* Dynamic Context Items */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1 gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-[17px] font-bold text-on-surface truncate">
                {scenario.sectionTitle}
              </h2>
              <span className="text-[12px] text-on-surface-variant whitespace-nowrap shrink-0 tabular-nums">
                · {scenario.badgeText}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:bg-secondary-container/50 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              新增物品
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {scenario.items.map((item) => (
              <ChecklistRow
                key={item.id}
                item={item}
                onToggle={() => onToggleItem('context', item.id)}
                onDelete={
                  scenario.items.length > 1
                    ? () => onRemoveContextItem(item.id)
                    : undefined
                }
              />
            ))}
          </div>
        </section>

        {/* Mobile Departure Button */}
        <div className="flex lg:hidden flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onDepart}
            className={`w-full min-h-[50px] px-5 py-3.5 rounded-xl text-[15px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer ${
              allReady
                ? 'bg-tertiary-container hover:bg-tertiary text-on-tertiary-container'
                : 'bg-primary hover:bg-primary-container text-on-primary'
            }`}
          >
            {allReady ? <CheckCircle2 className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            <span className="tabular-nums">
              {allReady
                ? `所有物品已備齊 (${checkedCount}/${totalCount})`
                : `即刻出發 · 檢查完畢 (${checkedCount}/${totalCount})`}
            </span>
          </button>
          <p className="text-center text-[12.5px] text-on-surface-variant">
            步出住家電子圍欄時將進行二次自動推播確認
          </p>
        </div>
      </div>

      {/* Add Checklist Item Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="新增今日檢查物品"
        subtitle="快速加入隨身提醒項目，並即時同步出發進度。"
      >
        <form onSubmit={handleSubmitNew} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="chk-title" className="text-[13px] font-semibold text-on-surface">
              物品名稱
            </label>
            <input
              id="chk-title"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="例如：折疊傘、期中報告紙本、行動電源"
              required
              autoFocus
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="chk-desc" className="text-[13px] font-semibold text-on-surface">
              備註或放置位置
            </label>
            <input
              id="chk-desc"
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="例如：放在玄關鞋櫃上層"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-on-surface">加入清單分類</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNewGroup('context')}
                className={`h-11 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                  newGroup === 'context'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {scenario.sectionTitle}
              </button>
              <button
                type="button"
                onClick={() => setNewGroup('essential')}
                className={`h-11 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                  newGroup === 'essential'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                日常三大必備
              </button>
            </div>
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
              加入清單
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

interface ChecklistRowProps {
  item: ChecklistItem;
  onToggle: () => void;
  onDelete?: () => void;
}

function ChecklistRow({ item, onToggle, onDelete }: ChecklistRowProps) {
  const isPending = !item.checked;
  return (
    <div
      className={`group rounded-2xl bg-surface-container-lowest shadow-sm p-4 flex items-center justify-between gap-3 transition-all ${
        isPending && item.alert ? 'ring-1 ring-error/25' : ''
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex-1 flex items-center gap-3.5 min-w-0 text-left cursor-pointer"
      >
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            item.checked
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container-highest text-transparent hover:bg-surface-dim'
          }`}
        >
          <Check className="w-4 h-4 stroke-[2.75]" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span
            className={`text-[15.5px] leading-snug truncate transition-colors ${
              item.checked
                ? 'line-through text-on-surface-variant/80 font-medium'
                : 'text-on-surface font-bold'
            }`}
          >
            {item.title}
          </span>
          <span
            className={`text-[13px] leading-snug mt-0.5 flex items-center gap-1 truncate ${
              isPending && item.alert
                ? 'text-error font-medium'
                : 'text-on-surface-variant/80'
            }`}
          >
            {isPending && item.alert && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
            <span className="truncate">{item.desc}</span>
          </span>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-[12px] font-semibold whitespace-nowrap ${
            item.checked
              ? 'text-on-surface-variant'
              : 'text-error'
          }`}
        >
          {item.checked ? (item.locationLabel === '待收納' ? '已備齊' : item.locationLabel) : '待收納'}
        </span>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`移除 ${item.title}`}
            className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
