import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Package,
  Plus,
  PlusCircle,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { ItemCategory, LibraryItem } from '../types/packpulse';
import { AppIcon } from './Icon';
import { Modal } from './Modal';

interface LibraryViewProps {
  items: LibraryItem[];
  activePlaceCount: number;
  onAddItem: (item: Omit<LibraryItem, 'id'>) => void;
  onDeleteItem: (id: string) => void;
  onSendToToday: (item: LibraryItem) => void;
}

const CATEGORY_TABS: Array<{ key: 'all' | ItemCategory; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'daily', label: '日常隨身' },
  { key: 'learning', label: '學習/學校' },
  { key: 'fitness', label: '運動健身' },
  { key: 'business', label: '工作商務' },
  { key: 'tech', label: '3C 配件' },
];

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  daily: '日常隨身',
  learning: '學習/學校',
  fitness: '運動健身',
  business: '工作商務',
  tech: '3C 配件',
};

const ICON_OPTIONS: Array<{ key: string; label: string }> = [
  { key: 'smartphone', label: '手機' },
  { key: 'laptop', label: '筆電' },
  { key: 'wallet', label: '錢包' },
  { key: 'key', label: '鑰匙' },
  { key: 'badge', label: '證件' },
  { key: 'headphones', label: '耳機' },
  { key: 'bottle', label: '水壺' },
  { key: 'towel', label: '毛巾' },
  { key: 'cable', label: '線材' },
  { key: 'backpack', label: '背包' },
];

export function LibraryView({
  items,
  activePlaceCount,
  onAddItem,
  onDeleteItem,
  onSendToToday,
}: LibraryViewProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ItemCategory>('all');
  const [query, setQuery] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<ItemCategory>('daily');
  const [newBound, setNewBound] = useState('綁定：學校、住家');
  const [newTracker, setNewTracker] = useState(true);
  const [newIcon, setNewIcon] = useState('backpack');

  const trackerCount = items.filter((i) => i.hasTracker).length;
  const coveragePct = items.length === 0 ? 0 : Math.round((trackerCount / items.length) * 100);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch =
        activeCategory === 'all' || item.categories.includes(activeCategory);
      const queryMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.boundPlaces.toLowerCase().includes(q) ||
        item.trackerLabel.toLowerCase().includes(q) ||
        item.primaryCategoryLabel.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [items, activeCategory, query]);

  const countForCategory = (key: 'all' | ItemCategory) =>
    key === 'all'
      ? items.length
      : items.filter((item) => item.categories.includes(key)).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddItem({
      name: trimmed,
      categories: [newCat],
      primaryCategoryLabel: CATEGORY_LABELS[newCat],
      boundPlaces: newBound.trim() || '綁定：隨身清單',
      trackerLabel: newTracker ? 'SmartTag 已就緒 · 100%' : '手動標記',
      trackerStatus: newTracker ? 'good' : 'manual',
      icon: newIcon,
      hasTracker: newTracker,
      battery: newTracker ? 100 : undefined,
    });
    setNewName('');
    setNewBound('綁定：學校、住家');
    setNewCat('daily');
    setNewTracker(true);
    setAddModalOpen(false);
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      {/* Inventory Stats Header */}
      <section className="rounded-2xl bg-surface-container p-5 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[12px] font-bold text-primary tracking-wide">
              庫存與感測概況
            </span>
            <h2 className="text-[22px] font-bold text-on-surface mt-0.5 tabular-nums">
              已建立 {items.length} 個物品
            </h2>
            <p className="text-[13.5px] text-on-surface-variant mt-1 tabular-nums">
              {trackerCount} 個綁定智慧防丟器 · 連線正常
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-surface-container-lowest shadow-sm text-primary flex items-center justify-center shrink-0">
            <Smartphone className="w-6 h-6" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 bg-surface-container-lowest/85 rounded-xl p-3">
          <div className="flex flex-col items-center justify-center py-1">
            <span className="text-[18px] font-bold text-primary tabular-nums">
              {coveragePct}%
            </span>
            <span className="text-[11.5px] text-on-surface-variant mt-0.5">防丟器綁定率</span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 border-x border-outline-variant/25">
            <span className="text-[18px] font-bold text-on-surface tabular-nums">
              {activePlaceCount} 處
            </span>
            <span className="text-[11.5px] text-on-surface-variant mt-0.5">守護地點</span>
          </div>
          <div className="flex flex-col items-center justify-center py-1">
            <span className="text-[18px] font-bold text-tertiary">良好</span>
            <span className="text-[11.5px] text-on-surface-variant mt-0.5">電池健康</span>
          </div>
        </div>
      </section>

      {/* Search & Add Row */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-[18px] h-[18px] text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋物品名稱、防丟器或綁定地點..."
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline text-[14px] shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/35"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清除搜尋"
              className="w-7 h-7 rounded-full flex items-center justify-center text-outline hover:text-on-surface absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="h-11 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>新增物品</span>
        </button>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {CATEGORY_TABS.map((tab) => {
          const active = activeCategory === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveCategory(tab.key)}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {tab.label} ({countForCategory(tab.key)})
            </button>
          );
        })}
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-lowest p-12 text-center shadow-sm flex flex-col items-center gap-2">
          <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-outline mb-1">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="text-[16px] font-bold text-on-surface">找不到符合的物品</h3>
          <p className="text-[13.5px] text-on-surface-variant">
            請試試其他關鍵字，或點選上方按鈕建立新物品。
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-surface-container-lowest shadow-sm p-4 flex flex-col justify-between gap-3.5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    item.hasTracker
                      ? 'bg-secondary-container/70 text-primary'
                      : 'bg-surface-container text-secondary'
                  }`}
                >
                  <AppIcon name={item.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15.5px] font-bold text-on-surface truncate">
                    {item.name}
                  </h3>
                  <div className="text-[12.5px] text-on-surface-variant mt-0.5 truncate">
                    {item.primaryCategoryLabel} · {item.boundPlaces}
                  </div>
                  <div
                    className={`text-[12.5px] font-semibold mt-1 inline-flex items-center gap-1 ${
                      item.trackerStatus === 'alert'
                        ? 'text-error'
                        : item.trackerStatus === 'good'
                        ? 'text-tertiary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {item.trackerStatus === 'good' && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{item.trackerLabel}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-outline-variant/20">
                <button
                  type="button"
                  onClick={() => onSendToToday(item)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary hover:underline py-1 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  加入今日檢查
                </button>
                <button
                  type="button"
                  aria-label={`刪除 ${item.name}`}
                  onClick={() => onDeleteItem(item.id)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Item Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="新增物品至物品庫"
        subtitle="建立後可隨時一鍵加入今日檢查清單。"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="lib-name" className="text-[13px] font-semibold text-on-surface">
              物品名稱
            </label>
            <input
              id="lib-name"
              type="text"
              required
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="例如：行動電源 10000mAh"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="lib-cat" className="text-[13px] font-semibold text-on-surface">
                分類
              </label>
              <select
                id="lib-cat"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as ItemCategory)}
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {CATEGORY_TABS.filter((c) => c.key !== 'all').map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="lib-bound" className="text-[13px] font-semibold text-on-surface">
                綁定地點說明
              </label>
              <input
                id="lib-bound"
                type="text"
                value={newBound}
                onChange={(e) => setNewBound(e.target.value)}
                placeholder="綁定：學校、辦公室"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-on-surface">物品圖示</span>
            <div className="grid grid-cols-5 gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setNewIcon(opt.key)}
                  className={`h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    newIcon === opt.key
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                  }`}
                  title={opt.label}
                  aria-label={opt.label}
                >
                  <AppIcon name={opt.key} className="w-[18px] h-[18px]" />
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low cursor-pointer">
            <input
              type="checkbox"
              checked={newTracker}
              onChange={(e) => setNewTracker(e.target.checked)}
              className="accent-primary w-4 h-4 rounded"
            />
            <span className="text-[13.5px] text-on-surface font-medium">
              已綁定智慧防丟器 (AirTag / SmartTag)
            </span>
          </label>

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
              建立物品
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
