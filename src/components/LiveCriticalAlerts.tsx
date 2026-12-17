import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  Phone,
  PlusCircle,
  ShieldAlert,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CriticalAlertItem, InspectionSubmission } from '../types';
import { EscalatedBadge, PhaseTag, SeverityBadge, playCriticalBeep } from './SharedBadges';

interface LiveCriticalAlertsProps {
  alerts: CriticalAlertItem[];
  submissions: InspectionSubmission[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAcknowledgeAlert: (alertId: string) => void;
  onOpenInspection: (submissionId: string) => void;
  onSimulateNewAlert: () => void;
  onSimulateEscalation: (alertId: string) => void;
}

export const LiveCriticalAlerts: React.FC<LiveCriticalAlertsProps> = ({
  alerts,
  submissions,
  soundEnabled,
  onToggleSound,
  onAcknowledgeAlert,
  onOpenInspection,
  onSimulateNewAlert,
  onSimulateEscalation,
}) => {
  const [callingDriver, setCallingDriver] = useState<{ name: string; phone: string; busId: string } | null>(null);

  // Order: Unacknowledged oldest first -> Acknowledged -> Withdrawn
  const sortedAlerts = [...alerts].sort((a, b) => {
    const rank = (s: CriticalAlertItem['status']) =>
      s === 'Awaiting response' ? 0 : s === 'Acknowledged' ? 1 : 2;
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status);
    return b.elapsedMinutes - a.elapsedMinutes;
  });

  const pendingSubmissions = submissions.filter((s) => s.overallResult === 'FAIL' && s.dispatcherStatus === 'PENDING');

  const formatTimer = (mins: number) => {
    const m = Math.floor(mins);
    const s = (mins * 17) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-DSP-003</span>
            <PhaseTag phase="P1" isNew />
            <span className="text-xs text-slate-500">/dispatcher/alerts</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Operations Coordinator — Live Critical Alerts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time WebSocket / SSE feed. Critical alerts never create SRs/Cases automatically (BR-05) and escalate to Supervisor & Branch Manager after 30 minutes (BR-11).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleSound();
              if (!soundEnabled) playCriticalBeep();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
              soundEnabled
                ? 'bg-red-50 text-red-700 border-red-300'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Sound: {soundEnabled ? 'On' : 'Muted'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (soundEnabled) playCriticalBeep();
              onSimulateNewAlert();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Simulate Live Alert
          </button>
        </div>
      </div>

      {/* Live Alert Cards */}
      <div className="space-y-3">
        {sortedAlerts.map((alert) => {
          const isUnack = alert.status === 'Awaiting response';
          const isAck = alert.status === 'Acknowledged';
          const isWithdrawn = alert.status === 'Withdrawn';

          return (
            <div
              key={alert.id}
              className={`rounded-xl border p-4 shadow-sm transition ${
                isUnack
                  ? 'bg-red-50/90 border-red-300 ring-1 ring-red-200'
                  : isAck
                  ? 'bg-amber-50/80 border-amber-300'
                  : 'bg-slate-100 border-slate-200 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-[260px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                        isUnack
                          ? 'bg-red-600 text-white animate-critical-pulse'
                          : isAck
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-500 text-white'
                      }`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {isWithdrawn ? 'WITHDRAWN BY DRIVER' : `CRITICAL — Check ${alert.checkRef}`}
                    </span>

                    {alert.escalated && !isWithdrawn && <EscalatedBadge />}

                    <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 bg-white/80 px-2 py-0.5 rounded border border-slate-200">
                      <Timer className="w-3.5 h-3.5 text-red-600" />
                      {formatTimer(alert.elapsedMinutes)} elapsed
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900">{alert.checkTitle}</div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>
                      Bus: <strong className="text-slate-900">{alert.busId}</strong>
                    </span>
                    <span>
                      Driver: <strong className="text-slate-900">{alert.driverName}</strong>
                    </span>
                    <span>
                      Station: <strong className="text-slate-900">{alert.station}</strong>
                    </span>
                    <span>Raised: {alert.raisedAt}</span>
                  </div>

                  {alert.escalated && !isWithdrawn && (
                    <div className="mt-1.5 text-xs text-rose-800 bg-rose-100/80 border border-rose-200 rounded-lg px-3 py-1.5 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        <strong>Escalated at {alert.escalatedAt}</strong> (30m SLA breached) — Notified: {alert.escalatedRecipients}
                      </span>
                    </div>
                  )}

                  {isAck && (
                    <div className="mt-1.5 text-xs text-amber-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      Acknowledged by <strong>{alert.acknowledgedBy}</strong> at {alert.acknowledgedAt}. Remains visible until inspection is actioned.
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {isUnack && (
                    <>
                      <button
                        type="button"
                        onClick={() => onAcknowledgeAlert(alert.id)}
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                      >
                        Acknowledge
                      </button>
                      {!alert.escalated && (
                        <button
                          type="button"
                          onClick={() => onSimulateEscalation(alert.id)}
                          className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-semibold transition cursor-pointer"
                          title="Simulate 30-min timeout escalation"
                        >
                          Simulate 30m Escalation
                        </button>
                      )}
                    </>
                  )}

                  <button
                    type="button"
                    disabled={!alert.driverPhone || isWithdrawn}
                    onClick={() =>
                      alert.driverPhone &&
                      setCallingDriver({ name: alert.driverName, phone: alert.driverPhone, busId: alert.busId })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Driver
                  </button>

                  {alert.submissionId ? (
                    <button
                      type="button"
                      onClick={() => onOpenInspection(alert.submissionId!)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2744] hover:bg-[#193b66] text-white text-xs font-semibold cursor-pointer"
                    >
                      Open inspection
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/70 text-slate-500 border border-slate-200 text-xs font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      Inspection in progress
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Other Failures Pending Review Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Other Failures Pending Review</h2>
            <p className="text-xs text-slate-500">
              Submitted inspections awaiting approval so the Coordinator can act without leaving the alerts workspace.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600">{pendingSubmissions.length} pending</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-4">Bus No.</th>
                <th className="py-2.5 px-4">Driver</th>
                <th className="py-2.5 px-4">Station</th>
                <th className="py-2.5 px-4">Failed Item(s)</th>
                <th className="py-2.5 px-4">Max Severity</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingSubmissions.map((sub) => {
                const firstFail = sub.failedPoints[0];
                const hasHigh = sub.failedPoints.some((p) => p.severity === 'High');
                return (
                  <tr key={sub.submissionId} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-[#0F2744]">{sub.busId}</td>
                    <td className="py-3 px-4 text-slate-700">{sub.driverName}</td>
                    <td className="py-3 px-4 text-slate-600">{sub.station}</td>
                    <td className="py-3 px-4 text-slate-700">
                      {firstFail ? (
                        <span>
                          <strong>Ref {firstFail.ref}:</strong> {firstFail.title}
                          {sub.failedPoints.length > 1 && (
                            <span className="text-slate-400 ml-1">(+{sub.failedPoints.length - 1} more)</span>
                          )}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <SeverityBadge severity={hasHigh ? 'High' : 'Medium'} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenInspection(sub.submissionId)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                      >
                        Approve / Review
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulated Call Driver Modal */}
      {callingDriver && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Bell className="w-6 h-6 animate-bounce" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Calling Driver…</h3>
            <p className="text-xs text-slate-600">
              {callingDriver.name} ({callingDriver.busId})<br />
              <span className="font-mono font-bold text-slate-800 text-sm">{callingDriver.phone}</span>
            </p>
            <button
              type="button"
              onClick={() => setCallingDriver(null)}
              className="w-full py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
            >
              End Call
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
