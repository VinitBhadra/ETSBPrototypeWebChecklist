import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Bell,
  Calendar,
  ClipboardCheck,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CriticalAlertItem,
  FollowUpTask,
  MiddayPromptItem,
  StationBusRow,
} from '../types';
import { STATIONS } from '../data/mockWebData';
import { EscalatedBadge, FollowUpCreatedFlag, PhaseTag } from './SharedBadges';

interface StationSupervisorMonitorProps {
  rows: StationBusRow[];
  middayPrompts: MiddayPromptItem[];
  alerts: CriticalAlertItem[];
  followUpTasks: FollowUpTask[];
  onOpenMiddayPrompts: () => void;
  onOpenReadOnlySubmission: (submissionId: string) => void;
  onOpenFollowUp: (taskId: string) => void;
}

export const StationSupervisorMonitor: React.FC<StationSupervisorMonitorProps> = ({
  rows,
  middayPrompts,
  alerts,
  followUpTasks,
  onOpenMiddayPrompts,
  onOpenReadOnlySubmission,
  onOpenFollowUp,
}) => {
  const [station, setStation] = useState<string>('Al Quoz');
  const [dateFilter, setDateFilter] = useState('2026-12-15');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Inspected' | 'Not Inspected' | 'Failed' | 'Approved' | 'Rejected'
  >('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'driverName' | 'busId'>('driverName');
  const [sortAsc, setSortAsc] = useState(true);

  const stationRows = useMemo(() => rows.filter((r) => r.station === station), [rows, station]);

  const totalBuses = stationRows.length;
  const inspected = stationRows.filter((r) => r.inspectionStatus !== 'NOT SUBMITTED').length;
  const notInspected = totalBuses - inspected;
  const withFailures = stationRows.filter((r) => r.failH + r.failM + r.failL > 0).length;
  const withCritical = stationRows.filter((r) => r.criticalCount > 0).length;
  const approvedCount = stationRows.filter((r) => r.inspectionStatus === 'APPROVED').length;

  const compliancePct = totalBuses > 0 ? Math.round((inspected / totalBuses) * 100) : 0;
  const barColor =
    compliancePct >= 90 ? 'bg-emerald-600' : compliancePct >= 70 ? 'bg-amber-500' : 'bg-red-600';

  const openMiddayCount = middayPrompts.filter((m) => m.station === station && m.status === 'Open').length;
  const escalatedAlerts = alerts.filter((a) => a.station === station && a.escalated && a.status === 'Awaiting response');
  const escalatedTasks = followUpTasks.filter((t) => t.station === station && t.escalated && !t.status.startsWith('Closed'));
  const totalEscalations = escalatedAlerts.length + escalatedTasks.length;

  const filteredRows = useMemo(() => {
    return stationRows
      .filter((r) => {
        if (statusFilter === 'Inspected') return r.inspectionStatus !== 'NOT SUBMITTED';
        if (statusFilter === 'Not Inspected') return r.inspectionStatus === 'NOT SUBMITTED';
        if (statusFilter === 'Failed') return r.result === 'FAIL';
        if (statusFilter === 'Approved') return r.inspectionStatus === 'APPROVED';
        if (statusFilter === 'Rejected') return r.inspectionStatus === 'REJECTED';
        return true;
      })
      .filter((r) => {
        if (search.trim().length < 2) return true;
        const q = search.toLowerCase();
        return r.driverName.toLowerCase().includes(q) || r.busId.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const cmp =
          sortBy === 'driverName'
            ? a.driverName.localeCompare(b.driverName)
            : a.busId.localeCompare(b.busId);
        return sortAsc ? cmp : -cmp;
      });
  }, [stationRows, statusFilter, search, sortBy, sortAsc]);

  const badgeForInspectionStatus = (st: StationBusRow['inspectionStatus']) => {
    const map = {
      'NOT SUBMITTED': 'bg-slate-100 text-slate-600 border-slate-200',
      SUBMITTED: 'bg-blue-50 text-blue-700 border-blue-200',
      APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      REJECTED: 'bg-red-50 text-red-700 border-red-200',
    };
    return <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${map[st]}`}>{st}</span>;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-SUP-001</span>
            <PhaseTag phase="P2" />
            <span className="text-xs text-slate-500">/supervisor/station/{station.toLowerCase().replace(/\s+/g, '-')}/inspections</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Station Supervisor — Inspection Monitor ({station})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Read-only real-time station monitor (auto-refreshes every 5 minutes). Supervisors cannot approve or reject inspections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Assigned Station:</span>
          <select
            value={station}
            onChange={(e) => setStation(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#0F2744]"
          >
            {STATIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Banners: Midday Prompts & Escalations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {openMiddayCount > 0 && (
          <button
            type="button"
            onClick={onOpenMiddayPrompts}
            className="text-left rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-300 p-3.5 flex items-center justify-between gap-3 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-xs text-amber-950">
              <ClipboardCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <div className="font-bold">
                  {openMiddayCount} Open Midday Inspection Prompt{openMiddayCount > 1 ? 's' : ''}
                </div>
                <div className="text-amber-800">School-to-Home trips closed — Vehicle Misuse inspection pending.</div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-amber-700 text-white text-xs font-bold shrink-0">
              Open SCR-SUP-002 →
            </span>
          </button>
        )}

        {totalEscalations > 0 && (
          <div className="rounded-xl bg-rose-50 border border-rose-300 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-rose-950">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <div>
                <div className="font-bold flex items-center gap-2">
                  {totalEscalations} Station Escalation{totalEscalations > 1 ? 's' : ''} Today (BR-11)
                  <EscalatedBadge compact />
                </div>
                <div className="text-rose-800">
                  {escalatedAlerts.length} critical alert(s) &gt;30m · {escalatedTasks.length} follow-up task(s) &gt;24h
                </div>
              </div>
            </div>
            {escalatedTasks[0] ? (
              <button
                type="button"
                onClick={() => onOpenFollowUp(escalatedTasks[0].taskId)}
                className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                View Task
              </button>
            ) : escalatedAlerts[0]?.submissionId ? (
              <button
                type="button"
                onClick={() => onOpenReadOnlySubmission(escalatedAlerts[0].submissionId!)}
                className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                View Item
              </button>
            ) : null}
          </div>
        )}
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Total Buses</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalBuses}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Inspected</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{inspected}</div>
        </div>
        <div className={`bg-white rounded-xl border p-3.5 shadow-2xs ${notInspected > 0 ? 'border-red-300 bg-red-50/40' : 'border-slate-200'}`}>
          <div className="text-[11px] font-medium text-slate-500">Not Inspected</div>
          <div className={`text-2xl font-extrabold mt-1 ${notInspected > 0 ? 'text-red-600' : 'text-slate-800'}`}>
            {notInspected}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">With Failures</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{withFailures}</div>
        </div>
        <div className={`bg-white rounded-xl border p-3.5 shadow-2xs ${withCritical > 0 ? 'border-red-300' : 'border-slate-200'}`}>
          <div className="text-[11px] font-medium text-slate-500">With Critical Alerts</div>
          <div className={`text-2xl font-extrabold mt-1 flex items-center gap-1.5 ${withCritical > 0 ? 'text-red-600' : 'text-slate-800'}`}>
            {withCritical}
            {withCritical > 0 && <ShieldAlert className="w-4 h-4" />}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Approved</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{approvedCount}</div>
        </div>
      </div>

      {/* Station Compliance Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800">Station Compliance Rate ({inspected} of {totalBuses} inspected)</span>
          <span className="font-extrabold text-slate-900">{compliancePct}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${compliancePct}%` }} />
        </div>
        <div className="text-[11px] text-slate-400">Thresholds: Green ≥ 90% · Amber 70–89% · Red &lt; 70%</div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 bg-white">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="text-xs text-slate-700 focus:outline-none" />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
        >
          <option value="All">Status: All</option>
          <option value="Inspected">Inspected</option>
          <option value="Not Inspected">Not Inspected</option>
          <option value="Failed">Failed</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search driver name or bus ID (min 2 chars)..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Read-only Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (sortBy === 'driverName') setSortAsc(!sortAsc);
                      else { setSortBy('driverName'); setSortAsc(true); }
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    Driver Name <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (sortBy === 'busId') setSortAsc(!sortAsc);
                      else { setSortBy('busId'); setSortAsc(true); }
                    }}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    Bus ID <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-4">Inspection Status</th>
                <th className="py-2.5 px-4">Result</th>
                <th className="py-2.5 px-4">Fail Count (H / M / L)</th>
                <th className="py-2.5 px-4">Critical</th>
                <th className="py-2.5 px-4">Dispatcher Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => (
                <tr
                  key={row.busId}
                  onClick={() => {
                    if (row.submissionId) onOpenReadOnlySubmission(row.submissionId);
                    else if (row.followUpTaskId) onOpenFollowUp(row.followUpTaskId);
                  }}
                  className={row.submissionId || row.followUpTaskId ? 'hover:bg-blue-50/40 cursor-pointer' : ''}
                >
                  <td className="py-3 px-4 font-semibold text-slate-800">{row.driverName}</td>
                  <td className="py-3 px-4 font-mono font-bold text-[#0F2744]">{row.busId}</td>
                  <td className="py-3 px-4">{badgeForInspectionStatus(row.inspectionStatus)}</td>
                  <td className="py-3 px-4">
                    {row.result === 'PASS' ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[11px]">PASS</span>
                    ) : row.result === 'FAIL' ? (
                      <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold text-[11px]">FAIL</span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {row.inspectionStatus === 'NOT SUBMITTED' ? '-' : `${row.failH} / ${row.failM} / ${row.failL}`}
                  </td>
                  <td className="py-3 px-4">
                    {row.criticalCount > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                        <Bell className="w-3 h-3" /> {row.criticalCount}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-700">
                    <div className="flex flex-col items-start gap-1">
                      <span>{row.dispatcherStatus}</span>
                      {row.followUpTaskNo && row.followUpTaskId && (
                        <FollowUpCreatedFlag
                          taskNo={row.followUpTaskNo}
                          closed={row.dispatcherStatus === 'Follow-up Closed'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenFollowUp(row.followUpTaskId!);
                          }}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
