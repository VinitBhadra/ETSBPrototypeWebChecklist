import React, { useState } from 'react';
import { CheckCircle2, Clock, Hammer, History, Info, Save } from 'lucide-react';
import { HammerConfigRow, ModuleSettings } from '../types';
import { PhaseTag } from './SharedBadges';

interface AdminSettingsProps {
  settings: ModuleSettings;
  onSaveSettings: (updated: ModuleSettings) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ settings, onSaveSettings }) => {
  const [hammerRows, setHammerRows] = useState<HammerConfigRow[]>(settings.hammerConfigs);
  const [targetSec, setTargetSec] = useState<number>(settings.criticalAlertDeliveryTargetSec);
  const [savedBanner, setSavedBanner] = useState(false);

  const updateRow = (idx: number, field: 'minHammers' | 'maxHammers', val: number) => {
    setHammerRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: Math.max(1, val) } : row))
    );
    setSavedBanner(false);
  };

  const handleSave = () => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const changes = [...settings.changeHistory];
    if (targetSec !== settings.criticalAlertDeliveryTargetSec) {
      changes.unshift({
        id: `CHG-${Date.now()}`,
        setting: 'Critical alert delivery target (NFR10)',
        oldValue: `${settings.criticalAlertDeliveryTargetSec} seconds`,
        newValue: `${targetSec} seconds`,
        changedBy: 'System Admin (Demo)',
        changedAt: `Today, ${now}`,
      });
    }
    const stdOld = settings.hammerConfigs[0];
    const stdNew = hammerRows[0];
    if (stdOld.minHammers !== stdNew.minHammers || stdOld.maxHammers !== stdNew.maxHammers) {
      changes.unshift({
        id: `CHG-${Date.now() + 1}`,
        setting: `Emergency hammer count — ${stdNew.busTypeName}`,
        oldValue: `Min ${stdOld.minHammers}, Max ${stdOld.maxHammers}`,
        newValue: `Min ${stdNew.minHammers}, Max ${stdNew.maxHammers}`,
        changedBy: 'System Admin (Demo)',
        changedAt: `Today, ${now}`,
      });
    }

    onSaveSettings({
      hammerConfigs: hammerRows,
      criticalAlertDeliveryTargetSec: targetSec,
      lastUpdatedAt: `Today, ${now}`,
      lastUpdatedBy: 'System Admin (Demo)',
      changeHistory: changes,
    });
    setSavedBanner(true);
  };

  const previewRow = hammerRows[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-ADM-002</span>
            <PhaseTag phase="P1" isNew />
            <span className="text-xs text-slate-500">/admin/settings (derived)</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Module Settings — Configurable Values (Section 4.4)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Last updated: <strong>{settings.lastUpdatedAt}</strong> by {settings.lastUpdatedBy}. Changes apply to inspections & alerts started after save.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>

      {savedBanner && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 text-xs text-emerald-900 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Settings saved without a code release (FR36). New values will apply to upcoming inspections and alerts.
        </div>
      )}

      <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-900 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <div>
          <strong>Derived Screen (FRS Section 4.4 · FR36):</strong> Only these two values are runtime settings. Fixed escalation timers (30 minutes for Critical Alerts and 24 hours for Follow-up Tasks per BR-11) are fixed business rules in this version.
        </div>
      </div>

      {/* Setting 1: Emergency Hammer Count (Point 26) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
              <Hammer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">1. Emergency Hammer Count (Checklist Point 26)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Minimum and maximum emergency hammers per bus type / size category. Starting values: Minimum 4, Maximum 6.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Used in: 4.1 (Pt 26), 6.4, 7.2, 17 (A17)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-4">Bus Type / Size Category</th>
                <th className="py-2.5 px-4">Class</th>
                <th className="py-2.5 px-4">Minimum Hammers</th>
                <th className="py-2.5 px-4">Maximum Hammers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hammerRows.map((row, idx) => (
                <tr key={row.busTypeId}>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.busTypeName}</td>
                  <td className="py-3 px-4 text-slate-600">{row.capacityLabel}</td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      min={1}
                      max={row.maxHammers}
                      value={row.minHammers}
                      onChange={(e) => updateRow(idx, 'minHammers', Number(e.target.value))}
                      className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 font-bold text-slate-800"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      min={row.minHammers}
                      max={12}
                      value={row.maxHammers}
                      onChange={(e) => updateRow(idx, 'maxHammers', Number(e.target.value))}
                      className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 font-bold text-slate-800"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Live Point 26 Text Preview */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
          <div className="font-bold text-slate-700">Live Driver App Text Preview (Point 26 — {previewRow.busTypeName}):</div>
          <div className="text-slate-800">
            <strong>EN:</strong> Verify {previewRow.minHammers} to {previewRow.maxHammers} emergency hammers are mounted and accessible.
          </div>
          <div className="text-slate-800" dir="rtl">
            <strong>AR:</strong> التحقق من تثبيت {previewRow.minHammers} إلى {previewRow.maxHammers} مطارق طوارئ وسهولة الوصول إليها.
          </div>
          <div className="text-slate-800" dir="rtl">
            <strong>UR:</strong> تصدیق کریں کہ {previewRow.minHammers} سے {previewRow.maxHammers} ایمرجنسی ہتھوڑے نصب اور قابل رسائی ہیں۔
          </div>
        </div>
      </div>

      {/* Setting 2: Critical Alert Delivery Target */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">2. Critical Alert Delivery Target (NFR10)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Maximum seconds within which a critical alert and push notification must reach the Dispatcher / Coordinator while online. Starting value: 10 seconds.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Used in: 5.3, 15 (NFR10), 7.5, 17 (A15)</span>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <input
            type="number"
            min={3}
            max={60}
            value={targetSec}
            onChange={(e) => {
              setTargetSec(Math.max(3, Number(e.target.value)));
              setSavedBanner(false);
            }}
            className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-sm font-extrabold text-[#0F2744]"
          />
          <span className="text-xs font-semibold text-slate-600">seconds</span>
        </div>
      </div>

      {/* Change History */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <History className="w-4 h-4 text-slate-600" />
          <h2 className="text-sm font-bold text-slate-900">Settings Change History</h2>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {settings.changeHistory.map((c) => (
            <div key={c.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-800">{c.setting}: </span>
                <span className="line-through text-slate-400 mr-1.5">{c.oldValue}</span>
                <span className="font-semibold text-emerald-700">→ {c.newValue}</span>
              </div>
              <div className="text-slate-500">
                {c.changedBy} · {c.changedAt}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
