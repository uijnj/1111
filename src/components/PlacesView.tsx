import { useState } from 'react';
import {
  BatteryCharging,
  CheckCircle2,
  Crosshair,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { GeofencePlace, ScenarioKey } from '../types/packpulse';
import { TAIPEI_MAP_SRC } from '../data/seedData';
import { Modal } from './Modal';

interface PlacesViewProps {
  places: GeofencePlace[];
  onTogglePlace: (id: string) => void;
  onSavePlace: (place: Omit<GeofencePlace, 'id' | 'mapX' | 'mapY'>, existingId?: string) => void;
  onDeletePlace: (id: string) => void;
  onJumpToScenario: (scenario: ScenarioKey) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warning') => void;
}

const TIMING_LABELS: Record<GeofencePlace['triggerTiming'], string> = {
  leave: '離開圍欄前 10 分鐘',
  enter: '進入圍欄時提醒',
  approach: '接近圍欄 500m 時',
  weekday: '固定週一至週五自動啟動',
};

export function PlacesView({
  places,
  onTogglePlace,
  onSavePlace,
  onDeletePlace,
  onJumpToScenario,
  onNotify,
}: PlacesViewProps) {
  const [query, setQuery] = useState('');
  const [selectedMapPlaceId, setSelectedMapPlaceId] = useState<string>(places[0]?.id ?? '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(false);

  const [name, setName] = useState('');
  const [district, setDistrict] = useState('台北市大安區');
  const [radius, setRadius] = useState(150);
  const [timing, setTiming] = useState<GeofencePlace['triggerTiming']>('leave');
  const [itemsInput, setItemsInput] = useState('手機, 錢包, 鑰匙');

  const activeCount = places.filter((p) => p.enabled).length;
  const totalBoundItems = places.reduce((acc, p) => acc + p.items.length, 0);

  const filteredPlaces = places.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.district.toLowerCase().includes(q) ||
      p.items.some((item) => item.toLowerCase().includes(q)) ||
      p.badge.toLowerCase().includes(q)
    );
  });

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setDistrict('台北市大安區');
    setRadius(150);
    setTiming('leave');
    setItemsInput('水壺, 學生證, 行動電源');
    setModalOpen(true);
  };

  const openEditModal = (place: GeofencePlace) => {
    setEditingId(place.id);
    setName(place.name);
    setDistrict(place.district);
    setRadius(place.radius);
    setTiming(place.triggerTiming);
    setItemsInput(place.items.join(', '));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const parsedItems = itemsInput
      .split(/[,，、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const existing = editingId ? places.find((p) => p.id === editingId) : undefined;
    onSavePlace(
      {
        name: trimmed,
        subtitle: existing?.subtitle ?? '自訂地理圍欄與隨身提醒規則',
        emoji: existing?.emoji ?? trimmed.slice(0, 1),
        badge: existing?.badge ?? '自訂情境',
        district: district.trim() || '台北市',
        radius,
        triggerTiming: timing,
        triggerLabel: TIMING_LABELS[timing],
        enabled: existing ? existing.enabled : true,
        items: parsedItems.length > 0 ? parsedItems : ['手機', '鑰匙'],
        scenarioKey: existing?.scenarioKey,
      },
      editingId ?? undefined
    );
    setModalOpen(false);
  };

  const selectedPlace = places.find((p) => p.id === selectedMapPlaceId) ?? places[0];

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      {/* Search & Quick Add */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-[18px] h-[18px] text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋已設定的地點、區域或綁定物品..."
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
          onClick={openCreateModal}
          className="h-11 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>新增地點</span>
        </button>
      </div>

      {/* Desktop 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left: Taipei Map & Power Banner */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-8">
          <section className="relative w-full rounded-2xl overflow-hidden bg-surface-container-low shadow-sm">
            <div className="relative h-60 sm:h-72 lg:h-80 w-full">
              {!mapFailed ? (
                <img
                  src={TAIPEI_MAP_SRC}
                  alt="台北市即時地理圍欄區域地圖"
                  referrerPolicy="no-referrer"
                  onError={() => setMapFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-secondary-container/60 via-surface-container-low to-primary-fixed/40 flex items-center justify-center">
                  <MapPin className="w-10 h-10 text-primary/60" />
                </div>
              )}

              {/* Subtle scrim for crisp readable overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-inverse-surface/20 to-transparent pointer-events-none" />

              {/* Interactive place markers */}
              {places.map((p) => {
                const isSelected = selectedPlace?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedMapPlaceId(p.id)}
                    style={{ left: `${p.mapX}%`, top: `${p.mapY}%` }}
                    aria-label={`檢視 ${p.name}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-bold transition-all cursor-pointer shadow-md ${
                      isSelected
                        ? 'w-9 h-9 bg-primary text-on-primary ring-4 ring-white/80 z-20 scale-110'
                        : p.enabled
                        ? 'w-7 h-7 bg-surface-container-lowest text-primary hover:scale-105 z-10'
                        : 'w-6 h-6 bg-surface-container-high text-on-surface-variant opacity-80 z-0'
                    }`}
                  >
                    <span className="text-[12px]">{p.emoji}</span>
                  </button>
                );
              })}

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-surface-container-lowest/92 backdrop-blur-md text-primary text-[12px] font-semibold shadow-sm tabular-nums">
                  {activeCount} 個圍欄守護中
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMapPlaceId(places[0]?.id ?? '');
                    onNotify('已重新定位至目前住家範圍 (台北市大安區)。', 'info');
                  }}
                  aria-label="重新定位"
                  className="w-9 h-9 rounded-full bg-surface-container-lowest/92 backdrop-blur-md text-on-surface flex items-center justify-center shadow-sm hover:bg-surface-container-lowest transition-colors cursor-pointer"
                >
                  <Crosshair className="w-[18px] h-[18px]" />
                </button>
              </div>

              <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3 text-inverse-on-surface">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-bold truncate">
                    {selectedPlace ? selectedPlace.name : '台北即時地理情境'}
                  </h3>
                  <p className="text-[12.5px] opacity-90 mt-0.5 tabular-nums truncate">
                    {selectedPlace
                      ? `${selectedPlace.district} · 半徑 ${selectedPlace.radius}m · ${selectedPlace.items.length} 件物品`
                      : `智慧預警已綁定 ${totalBoundItems} 件隨身物品`}
                  </p>
                </div>
                <span className="text-[12px] font-semibold opacity-95 whitespace-nowrap shrink-0">
                  GPS 高精度
                </span>
              </div>
            </div>
          </section>

          <button
            type="button"
            onClick={openCreateModal}
            className="w-full p-4 rounded-2xl bg-surface-container-lowest hover:bg-surface-container-low shadow-sm flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-secondary-container/50 text-primary flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[15.5px] font-bold text-on-surface">新增智慧守護地點</div>
                <p className="text-[13px] text-on-surface-variant truncate mt-0.5">
                  自訂半徑、離開與抵達自動提醒清單
                </p>
              </div>
            </div>
            <Plus className="w-5 h-5 text-on-surface-variant shrink-0" />
          </button>

          <section className="p-4 rounded-2xl bg-secondary-container/40 flex items-start gap-3">
            <BatteryCharging className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[14.5px] font-bold text-on-surface">省電與精度平衡機制</h4>
              <p className="text-[13px] text-on-surface-variant mt-0.5 leading-relaxed">
                利用原生智慧地理圍欄架構，背景運作耗電量低於 2.3%，僅在跨越特定邊界時主動喚醒檢查通知。
              </p>
            </div>
          </section>
        </div>

        {/* Right: Place Rules List */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-bold text-on-surface">設定的地點規則</h2>
              <span className="text-[12.5px] text-on-surface-variant tabular-nums">
                · {filteredPlaces.length}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[12.5px] text-on-surface-variant">
              <CheckCircle2 className="w-3.5 h-3.5 text-tertiary" />
              本機即時儲存
            </span>
          </div>

          {filteredPlaces.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-lowest p-10 text-center shadow-sm">
              <p className="text-[15px] font-semibold text-on-surface">找不到符合的地點規則</p>
              <p className="text-[13px] text-on-surface-variant mt-1">請嘗試其他關鍵字或新增地點。</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredPlaces.map((place) => {
                const isSelected = selectedPlace?.id === place.id;
                return (
                  <article
                    key={place.id}
                    onClick={() => setSelectedMapPlaceId(place.id)}
                    className={`rounded-2xl bg-surface-container-lowest shadow-sm p-4 sm:p-5 flex flex-col gap-3.5 transition-all cursor-pointer ${
                      place.enabled ? '' : 'opacity-75'
                    } ${isSelected ? 'ring-1 ring-primary/35' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center text-[17px] font-bold shrink-0 ${
                            place.enabled
                              ? 'bg-secondary-container/60 text-primary'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {place.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <h3 className="text-[16px] font-bold text-on-surface truncate">
                              {place.name}
                            </h3>
                            <span className="text-[12px] font-medium text-on-surface-variant">
                              {place.enabled ? place.badge : '暫停守護'}
                            </span>
                          </div>
                          <p className="text-[13px] text-on-surface-variant mt-0.5 tabular-nums truncate">
                            {place.district} · 半徑 {place.radius}m
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={place.enabled}
                        aria-label={`切換 ${place.name} 守護狀態`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePlace(place.id);
                        }}
                        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer mt-1 ${
                          place.enabled ? 'bg-primary' : 'bg-surface-container-highest'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                            place.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-on-surface-variant">
                      <span className="font-medium text-on-surface">{place.triggerLabel}</span>
                      <span className="text-outline-variant" aria-hidden="true">·</span>
                      <span className="tabular-nums">綁定 {place.items.length} 件物品</span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-outline-variant/20">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-on-surface">
                        {place.items.join(' · ')}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {place.scenarioKey && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onJumpToScenario(place.scenarioKey!);
                            }}
                            className="text-[12.5px] font-semibold text-primary hover:underline px-2 py-1.5 whitespace-nowrap cursor-pointer"
                          >
                            檢視清單
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`編輯 ${place.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(place);
                          }}
                          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors cursor-pointer"
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>
                        {places.length > 1 && (
                          <button
                            type="button"
                            aria-label={`刪除 ${place.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePlace(place.id);
                            }}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:bg-error-container/40 hover:text-error transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Geofence Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? '編輯地理圍欄規則' : '設定新地理圍欄'}
        subtitle="自訂觸發半徑與隨身必備物品。"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="place-name" className="text-[13px] font-semibold text-on-surface">
                地點名稱
              </label>
              <input
                id="place-name"
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：圖書館、攀岩館"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="place-district" className="text-[13px] font-semibold text-on-surface">
                區域位置
              </label>
              <input
                id="place-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="台北市大安區"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-on-surface">圍欄觸發半徑</span>
            <div className="grid grid-cols-3 gap-2">
              {[50, 150, 300].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRadius(val)}
                  className={`h-11 rounded-xl text-[13.5px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    radius === val
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {val} 公尺
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-on-surface">觸發通知時機</span>
            <div className="flex flex-col gap-2">
              {(
                [
                  ['leave', '離開催促（離家前 10 分鐘提醒防漏）'],
                  ['enter', '抵達確認（進入圍欄時檢查隨身物）'],
                  ['approach', '接近提醒（接近 500 公尺準備用具）'],
                  ['weekday', '平日排程（固定週一至週五啟動）'],
                ] as Array<[GeofencePlace['triggerTiming'], string]>
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    timing === value ? 'bg-secondary-container/45' : 'bg-surface-container-low'
                  }`}
                >
                  <input
                    type="radio"
                    name="trigger-timing"
                    checked={timing === value}
                    onChange={() => setTiming(value)}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="text-[13.5px] text-on-surface">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="place-items" className="text-[13px] font-semibold text-on-surface">
              綁定物品（以逗號分隔）
            </label>
            <input
              id="place-items"
              type="text"
              value={itemsInput}
              onChange={(e) => setItemsInput(e.target.value)}
              placeholder="學生證, 筆電, 水壺"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-11 px-4 rounded-xl text-[14px] font-semibold text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {editingId ? '儲存變更' : '新增地點規則'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
