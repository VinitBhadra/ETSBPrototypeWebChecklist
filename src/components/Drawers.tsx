import React, { useState } from 'react';
import { Bell, FileText, Sparkles, X } from 'lucide-react';
import { AuditEvent, NotificationLog, WebScreenId } from '../types';

export const PhotoLightbox: React.FC<{
  photo: { src: string; caption: string } | null;
  onClose: () => void;
}> = ({ photo, onClose }) => {
  if (!photo) return null;
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
      >
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-200">
          <span className="font-semibold">{photo.caption}</span>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-slate-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 flex justify-center bg-slate-950">
          <img src={photo.src} alt={photo.caption} className="max-h-[70vh] rounded-lg object-contain" />
        </div>
      </div>
    </div>
  );
};

export const AuditNotificationsDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  auditEvents: AuditEvent[];
  notifications: NotificationLog[];
}> = ({ open, onClose, auditEvents, notifications }) => {
  const [tab, setTab] = useState<'audit' | 'notifications'>('audit');
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#070D1E] text-white">
          <div>
            <h2 className="text-sm font-bold">Live System Audit & Notifications</h2>
            <p className="text-[11px] text-slate-300">FRS Section 12 (AUD-001–022) & Section 13.5 (INT-04)</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 gap-1 text-xs">
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`flex-1 py-2 rounded-lg font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'audit' ? 'bg-white text-[#0F2744] shadow-2xs' : 'text-slate-600'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Audit Trail ({auditEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('notifications')}
            className={`flex-1 py-2 rounded-lg font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'notifications' ? 'bg-white text-[#0F2744] shadow-2xs' : 'text-slate-600'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Notifications INT-04 ({notifications.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs">
          {tab === 'audit'
            ? auditEvents.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-slate-200 p-3 space-y-1 bg-slate-50/60">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#0F2744] text-white text-[10px]">
                      {ev.code} · {ev.description}
                    </span>
                    <span className="text-[11px] text-slate-400">{ev.timestamp}</span>
                  </div>
                  <div className="text-slate-800">{ev.detail}</div>
                  <div className="text-[11px] text-slate-500">Actor: {ev.actor}</div>
                </div>
              ))
            : notifications.map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-200 p-3 space-y-1 bg-amber-50/40">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{n.event}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{n.timestamp}</span>
                  </div>
                  <div className="text-slate-700">{n.message}</div>
                  <div className="text-[11px] text-slate-500">
                    To: <strong>{n.recipient}</strong> · Channel: {n.channel}
                  </div>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};

export const WhatsNewModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onJump: (screen: WebScreenId) => void;
}> = ({ open, onClose, onJump }) => {
  if (!open) return null;

  const items: { screen: WebScreenId; tag: string; title: string; summary: string }[] = [
    {
      screen: 'SCR-DSP-001',
      tag: 'BR-07 · Oct 2026',
      title: 'SCR-DSP-001 — Fail-only Queue + Follow-up Tasks Panel',
      summary:
        'PASS inspections with Medium/Low failures no longer enter the approval queue. They release the bus, send one consolidated notification, and appear in the Follow-up Tasks panel.',
    },
    {
      screen: 'SCR-DSP-004',
      tag: 'NEW SCREEN · P1 MBN',
      title: 'SCR-DSP-004 — Follow-up Task (Medium / Low Failures)',
      summary:
        'Replaces Dismiss. One task per PASS inspection with M/L failures. No per-item checkboxes — Coordinator clicks Acknowledge (stops 24h escalation), then Raise Requests or Close – No Action.',
    },
    {
      screen: 'SCR-DSP-003',
      tag: 'BR-11 · Escalation',
      title: 'SCR-DSP-003 — Live Critical Alerts & 30m Escalation',
      summary:
        'Unacknowledged critical alerts escalate after 30 minutes to Station Supervisor & Branch Manager (AUD-020), showing an ESCALATED tag everywhere without taking ownership from Coordinator.',
    },
    {
      screen: 'SCR-SUP-002',
      tag: 'NEW SCREEN · P1 MBN',
      title: 'SCR-SUP-002 — Midday Inspection Prompt (Vehicle Misuse INT-05)',
      summary:
        'Responsive desktop/phone-browser screen triggered when SmartBUS closes a School-to-Home trip (BR-10). Displays today’s Vehicle Misuse events and records short outcome + photos.',
    },
    {
      screen: 'SCR-MGT-001',
      tag: 'WGT-003 Update',
      title: 'SCR-MGT-001 — Management Dashboard (WGT-003 Severity Series)',
      summary:
        'WGT-003 stacked column series updated from Mechanical / Technical to High / Medium / Low severity. Includes all 7 interactive widgets (WGT-001 to WGT-007).',
    },
    {
      screen: 'RPT-001',
      tag: 'RPT-001 · 10:00 AM',
      title: 'RPT-001 — Daily Fleet Inspection Summary',
      summary:
        'Includes Coordinator station-scope lock, Follow-up task metrics, Morning trip refusals (AUD-016), and Midday inspection counts.',
    },
    {
      screen: 'SCR-ADM-001',
      tag: 'Derived · P1 MBN',
      title: 'SCR-ADM-001 & SCR-ADM-002 — Checklist Master & Settings',
      summary:
        '44 answerable checks + 2 group headers (12 Fluids, 17 Seatbelts) in EN/AR/UR, plus configurable Emergency Hammer count (Pt 26) and Critical Alert delivery target (10s).',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900">ET-SBA-FRS-002 v5.3 — Web Changes Quick Guide</h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {items.map((it) => (
            <button
              key={it.screen}
              type="button"
              onClick={() => {
                onJump(it.screen);
                onClose();
              }}
              className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition cursor-pointer space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs text-[#0F2744]">{it.title}</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                  {it.tag}
                </span>
              </div>
              <p className="text-xs text-slate-600">{it.summary}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
