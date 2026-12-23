import { useState } from 'react';
import {
  Award,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Navigation,
  Play,
  Shield,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AppSettings, GpsMode, TriggerLogEntry } from '../types/packpulse';
import { Modal } from './Modal';

interface SettingsViewProps {
  settings: AppSettings;
  historyLogs: TriggerLogEntry[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSimulateTrigger: () => void;
  onClearHistory: () => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warning') => void;
}

const GPS_MODE_META: Record<GpsMode, { label: string; desc: string }> = {
  smart: {
    label: '智慧情境動態調節',
    desc: '靜止休眠 · 離開熱點提高頻率（約耗電 2.1%/日）',
  },
  precise: {
    label: '高精度即時監控',
    desc: '高頻衛星定位 · 適合重要考試與出差日（約耗電 4.6%/日）',
  },
  saver: {
    label: '極致省電模式',
    desc: '僅依賴基地台與 Wi-Fi 切換邊界（約耗電 0.9%/日）',
  },
};

export function SettingsView({
  settings,
  historyLogs,
  onUpdateSettings,
  onSimulateTrigger,
  onClearHistory,
  onNotify,
}: SettingsViewProps) {
  const [gpsModalOpen, setGpsModalOpen] = useState(false);

  const handleExportCsv = () => {
    const header = '時間,觸發地點,狀態,提醒項目,詳細紀錄';
    const rows = historyLogs.map((log) =>
      [log.timestamp, log.locationLabel, log.statusLabel, log.title, log.detail]
        .map((field) => `"${field.replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob(['\uFEFF' + [header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'packpulse-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('已匯出本月觸發紀錄報告 (packpulse-history.csv)', 'success');
  };

  return (
    <div className="animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Left Column: Monthly Report & Controls */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        {/* Monthly Protection Report */}
        <section className="rounded-2xl bg-surface-container-lowest shadow-sm p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[12px] font-semibold text-secondary tracking-wide">
                安全守護月報
              </span>
              <h2 className="text-[22px] font-extrabold text-on-surface tracking-tight mt-0.5">
                安心出行防護
              </h2>
            </div>
            <span className="text-[12.5px] font-semibold text-primary whitespace-nowrap shrink-0 mt-1">
              即時守護中
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-on-surface-variant text-[12.5px] font-semibold">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>成功防忘提醒</span>
              </div>
              <div className="flex items-baseline gap-1 mt-1 tabular-nums">
                <span className="text-[30px] leading-none font-extrabold text-on-surface">
                  {settings.preventedCount}
                </span>
                <span className="text-[12.5px] font-semibold text-on-surface-variant">次</span>
              </div>
              <span className="text-[12px] text-on-surface-variant mt-0.5">本月累計挽救健忘</span>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-on-surface-variant text-[12.5px] font-semibold">
                <Shield className="w-4 h-4 text-primary" />
                <span>全月防護率</span>
              </div>
              <div className="flex items-baseline gap-0.5 mt-1 tabular-nums">
                <span className="text-[30px] leading-none font-extrabold text-primary">
                  {settings.protectionRate.toFixed(1)}
                </span>
                <span className="text-[14px] font-bold text-primary">%</span>
              </div>
              <span className="text-[12px] text-on-surface-variant mt-0.5">出門無後顧之憂</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-secondary-container/45">
            <div className="flex items-center gap-2 min-w-0">
              <Award className="w-[18px] h-[18px] text-tertiary shrink-0" />
              <span className="text-[13.5px] font-semibold text-on-surface truncate tabular-nums">
                連續 {settings.streakDays} 天達成零遺漏紀錄
              </span>
            </div>
            <span className="text-[12px] font-bold text-primary whitespace-nowrap shrink-0">
              持續保持
            </span>
          </div>
        </section>

        {/* GPS & Geofence Calibration */}
        <section className="rounded-2xl bg-surface-container-lowest shadow-sm p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Navigation className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-bold text-on-surface">GPS 與地理圍欄</h3>
            </div>
            <button
              type="button"
              onClick={() => setGpsModalOpen(true)}
              className="text-[13px] font-semibold text-primary hover:underline cursor-pointer"
            >
              進階校準
            </button>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant/20">
            <button
              type="button"
              onClick={() => setGpsModalOpen(true)}
              className="flex items-center justify-between py-3 text-left hover:bg-surface-container-low/50 -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
            >
              <div className="min-w-0 pr-3">
                <div className="flex items-center gap-2">
                  <span className="text-[14.5px] font-semibold text-on-surface">
                    {GPS_MODE_META[settings.gpsMode].label}
                  </span>
                  {settings.gpsMode === 'smart' && (
                    <span className="text-[11.5px] font-semibold text-primary">推薦</span>
                  )}
                </div>
                <p className="text-[12.5px] text-on-surface-variant mt-0.5">
                  {GPS_MODE_META[settings.gpsMode].desc}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-outline shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setGpsModalOpen(true)}
              className="flex items-center justify-between py-3 text-left hover:bg-surface-container-low/50 -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
            >
              <div className="min-w-0 pr-3">
                <span className="text-[14.5px] font-semibold text-on-surface">離開預警緩衝區</span>
                <p className="text-[12.5px] text-on-surface-variant mt-0.5 tabular-nums">
                  出門前 {settings.leadTimeMinutes} 分鐘 / 半徑 {settings.bufferRadius} 公尺主動偵測
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-outline shrink-0" />
            </button>

            <div className="flex items-center justify-between py-3 px-0.5">
              <div>
                <span className="text-[14.5px] font-semibold text-on-surface">背景定位授權狀態</span>
                <p className="text-[12.5px] text-on-surface-variant mt-0.5">
                  已授權「始終允許」常駐守護
                </p>
              </div>
              <span className="text-[12.5px] font-semibold text-tertiary whitespace-nowrap">
                正常運作
              </span>
            </div>
          </div>
        </section>

        {/* Feedback Switches */}
        <section className="rounded-2xl bg-surface-container-lowest shadow-sm p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 pb-2 border-b border-outline-variant/20">
            <div className="w-8 h-8 rounded-full bg-secondary-container/60 text-on-secondary-fixed flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="text-[16px] font-bold text-on-surface">提醒反饋開關</h3>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant/20">
            <SettingToggleRow
              title="出發前推播聲音提醒"
              desc="接近大門自動播放清脆提示音"
              checked={settings.soundAlert}
              onChange={(checked) => {
                onUpdateSettings({ soundAlert: checked });
                onNotify(checked ? '已開啟推播聲音提醒' : '已關閉推播聲音提醒', 'info');
              }}
            />
            <SettingToggleRow
              title="藍牙耳機語音朗讀"
              desc="支援 AirPods / 耳機直讀缺漏項目"
              checked={settings.voiceReadout}
              onChange={(checked) => {
                onUpdateSettings({ voiceReadout: checked });
                onNotify(checked ? '已開啟藍牙耳機語音朗讀' : '已關閉藍牙耳機語音朗讀', 'info');
              }}
            />
            <SettingToggleRow
              title="觸覺震動強調（強烈提醒）"
              desc="重要證件未備齊時觸發震動警示"
              checked={settings.hapticAlert}
              onChange={(checked) => {
                onUpdateSettings({ hapticAlert: checked });
                onNotify(checked ? '已開啟觸覺震動提醒' : '已關閉觸覺震動提醒', 'info');
              }}
            />
          </div>
        </section>
      </div>

      {/* Right Column: Trigger History Log */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        <section className="rounded-2xl bg-surface-container-lowest shadow-sm p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-bold text-on-surface">
                最近觸發提醒紀錄 ({historyLogs.length})
              </h3>
            </div>
            {historyLogs.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-secondary hover:text-error transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清空紀錄
              </button>
            )}
          </div>

          {historyLogs.length === 0 ? (
            <div className="py-10 text-center text-on-surface-variant">
              <p className="text-[14.5px] font-semibold text-on-surface">目前尚無觸發紀錄</p>
              <p className="text-[13px] mt-1">可點選下方「測試圍欄觸發」體驗即時提醒。</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {historyLogs.map((log) => (
                <article
                  key={log.id}
                  className="p-3.5 rounded-xl bg-surface-container-low flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-secondary font-medium tabular-nums truncate">
                      {log.timestamp} · {log.locationLabel}
                    </span>
                    <span
                      className={`font-semibold whitespace-nowrap shrink-0 ${
                        log.statusTone === 'primary'
                          ? 'text-primary'
                          : log.statusTone === 'tertiary'
                          ? 'text-tertiary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {log.statusLabel}
                    </span>
                  </div>
                  <p className="text-[14.5px] font-bold text-on-surface">{log.title}</p>
                  <div className="flex items-center gap-1.5 text-[12.5px] text-on-surface-variant">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{log.detail}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={historyLogs.length === 0}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-[13px] font-semibold text-secondary hover:bg-surface-container-low disabled:opacity-40 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              匯出本月紀錄報告
            </button>
            <button
              type="button"
              onClick={onSimulateTrigger}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              測試圍欄觸發
            </button>
          </div>
        </section>
      </div>

      {/* GPS Calibration Modal */}
      <Modal
        open={gpsModalOpen}
        onClose={() => setGpsModalOpen(false)}
        title="GPS 與地理圍欄校準"
        subtitle="調整定位精確度、緩衝半徑與提前提醒時間。"
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-on-surface">運行定位模式</span>
            {(['smart', 'precise', 'saver'] as GpsMode[]).map((mode) => {
              const active = settings.gpsMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ gpsMode: mode })}
                  className={`p-3.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-secondary-container/60 ring-1 ring-primary/40'
                      : 'bg-surface-container-low hover:bg-surface-container'
                  }`}
                >
                  <div className="text-[14px] font-bold text-on-surface">
                    {GPS_MODE_META[mode].label}
                  </div>
                  <div className="text-[12.5px] text-on-surface-variant mt-0.5">
                    {GPS_MODE_META[mode].desc}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-on-surface">離開預警半徑</span>
              <span className="font-bold text-primary tabular-nums">{settings.bufferRadius} 公尺</span>
            </div>
            <input
              type="range"
              min={30}
              max={200}
              step={10}
              value={settings.bufferRadius}
              onChange={(e) => onUpdateSettings({ bufferRadius: Number(e.target.value) })}
              className="w-full accent-primary cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-on-surface">出發提前提醒時間</span>
              <span className="font-bold text-primary tabular-nums">
                {settings.leadTimeMinutes} 分鐘
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={30}
              step={5}
              value={settings.leadTimeMinutes}
              onChange={(e) => onUpdateSettings({ leadTimeMinutes: Number(e.target.value) })}
              className="w-full accent-primary cursor-pointer"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setGpsModalOpen(false);
                onNotify('已更新 GPS 與地理圍欄校準參數。', 'success');
              }}
              className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold cursor-pointer"
            >
              完成設定
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

interface SettingToggleRowProps {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function SettingToggleRow({ title, desc, checked, onChange }: SettingToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <span className="text-[14.5px] font-semibold text-on-surface block">{title}</span>
        <span className="text-[12.5px] text-on-surface-variant block mt-0.5">{desc}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-primary' : 'bg-surface-container-highest'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
