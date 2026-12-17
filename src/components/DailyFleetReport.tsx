import React, { useMemo, useState } from 'react';
import {
  Calendar,
  FileSpreadsheet,
  FileText,
  Lock,
  Mail,
} from 'lucide-react';
import { DailyReportRow } from '../types';
import { BRANCHES, STATIONS } from '../data/mockWebData';
import { PhaseTag } from './SharedBadges';

interface DailyFleetReportProps {
  rows: DailyReportRow[];
}

const ALL_STATUS_OPTIONS = [
  'Inspected',
  'Not Inspected',
  'Failed',
  'Approved',
  'Rejected',
  'Follow-up Open',
  'Follow-up Closed',
] as const;

export const DailyFleetReport: React.FC<DailyFleetReportProps> = ({ rows }) => {
  const [dateFilter, setDateFilter] = useState('2026-12-15');
  const [coordinatorScopeMode, setCoordinatorScopeMode] = useState(false);
  const coordAssignedStations = ['Al Quoz', 'Al Nahda'];

  const [selectedStations, setSelectedStations] = useState<string[]>([...STATIONS]);
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([...ALL_STATUS_OPTIONS]);
  const [showFailuresOnly, setShowFailuresOnly] = useState(false);
  const [criticalAlertsOnly, setCriticalAlertsOnly] = useState(false);

  const effectiveStations = coordinatorScopeMode ? coordAssignedStations : selectedStations;

  const toggleStation = (st: string) => {
    if (coordinatorScopeMode) return;
    setSelectedStations((prev) =>
      prev.includes(st) ? (prev.length > 1 ? prev.filter((x) => x !== st) : prev) : [...prev, st]
    );
  };

  const toggleStatus = (st: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st]
    );
  };

  const filteredRows = useMemo(() => {
    return rows
      .filter((r) => effectiveStations.includes(r.station))
      .filter((r) => (branchFilter === 'ALL' || coordinatorScopeMode ? true : r.branch === branchFilter))
      .filter((r) => {
        if (showFailuresOnly && r.overallResult !== 'FAIL') return false;
        if (criticalAlertsOnly && r.criticalAlerts === 0) return false;
        const matchesStatus =
          (r.overallResult !== 'NOT_INSPECTED' && selectedStatuses.includes('Inspected')) ||
          (r.overallResult === 'NOT_INSPECTED' && selectedStatuses.includes('Not Inspected')) ||
          (r.overallResult === 'FAIL' && selectedStatuses.includes('Failed')) ||
          (r.dispatcherStatus === 'APPROVED' && selectedStatuses.includes('Approved')) ||
          (r.dispatcherStatus === 'REJECTED' && selectedStatuses.includes('Rejected')) ||
          (r.dispatcherStatus === 'FOLLOW_UP_OPEN' && selectedStatuses.includes('Follow-up Open')) ||
          (r.dispatcherStatus === 'FOLLOW_UP_CLOSED' && selectedStatuses.includes('Follow-up Closed'));
        return matchesStatus;
      });
  }, [rows, effectiveStations, branchFilter, showFailuresOnly, criticalAlertsOnly, selectedStatuses, coordinatorScopeMode]);

  // 16 Summary Metrics (scaled cleanly when scoped to Coordinator stations vs full fleet)
  const scale = coordinatorScopeMode ? 0.55 : 1;
  const totalBuses = Math.round(400 * scale);
  const inspected = Math.round(362 * scale);
  const notInspected = totalBuses - inspected;
  const passed = Math.round(298 * scale);
  const passedWithML = Math.round(41 * scale);
  const failed = inspected - passed;

  const summaryMetrics = [
    { label: 'Total Buses', value: `${totalBuses}`, tone: 'text-slate-900' },
    { label: 'Inspected', value: `${inspected} (${Math.round((inspected / totalBuses) * 100)}%)`, tone: 'text-blue-700' },
    { label: 'Not Inspected', value: `${notInspected} (${Math.round((notInspected / totalBuses) * 100)}%)`, tone: 'text-slate-600' },
    { label: 'Passed', value: `${passed} (${Math.round((passed / inspected) * 100)}%)`, tone: 'text-emerald-700' },
    { label: '↳ of which with Medium/Low failures', value: `${passedWithML}`, tone: 'text-amber-700' },
    { label: 'Failed (Overall Result = Fail)', value: `${failed} (${Math.round((failed / inspected) * 100)}%)`, tone: 'text-red-700' },
    { label: 'Critical alerts raised', value: `${Math.round(19 * scale)}`, tone: 'text-red-600' },
    { label: 'Dispatcher Approved', value: `${Math.round(58 * scale)}`, tone: 'text-emerald-700' },
    { label: 'Dispatcher Pending', value: `${Math.round(6 * scale)}`, tone: 'text-amber-600' },
    { label: 'Dispatcher Rejected', value: '0', tone: 'text-slate-700' },
    { label: 'Follow-up tasks (open / closed, esc.)', value: coordinatorScopeMode ? '4 / 19 (1 escalated)' : '6 / 35 (2 escalated)', tone: 'text-indigo-700' },
    { label: 'Critical alerts escalated', value: '1', tone: 'text-rose-700' },
    { label: 'Morning trip starts refused (AUD-016)', value: `${Math.round(4 * scale)}`, tone: 'text-slate-800' },
    { label: 'Midday insp. (prompt / rec. / misuse)', value: coordinatorScopeMode ? '192 / 188 / 2' : '350 / 341 / 3', tone: 'text-slate-800' },
    { label: 'Integrations Created (SR | Case)', value: coordinatorScopeMode ? '41 (SR: 23 | Case: 18)' : '74 (SR: 41 | Case: 33)', tone: 'text-sky-700' },
    { label: 'N/A answers', value: `${Math.round(126 * scale)}`, tone: 'text-slate-600' },
  ];

  const handleExportExcel = () => {
    const headers = [
      'Bus ID', 'Driver Name', 'Station', 'Submitted At', 'Odometer', 'Fuel Level',
      'Overall Result', 'Pass/Fail/NA', 'Failed H/M/L', 'Critical Alerts',
      'Dispatcher Status', 'Follow-up Task', 'Midday Inspection', 'SR Numbers', 'Case Numbers', 'Approved At',
    ];
    const body = filteredRows.map((r) => [
      r.busId, r.driverName, r.station, r.submittedAt, r.odometer ?? '—', r.fuelLevel,
      r.overallResult, `${r.passCount}/${r.failCount}/${r.naCount}`, `${r.failH}/${r.failM}/${r.failL}`,
      r.criticalAlerts, r.dispatcherStatus, r.followUpTask, r.middayInspection, r.srNumbers, r.caseNumbers, r.approvedAt,
    ]);
    const csv = [headers, ...body].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RPT-001-daily-fleet-summary-${dateFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">RPT-001</span>
            <PhaseTag phase="P2" isNew />
            <span className="text-xs text-slate-500">Reports Tab · Daily Fleet Inspection Summary</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Daily Fleet Inspection Summary (RPT-001)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            Auto-generated daily at 10:00 AM (PDF primary + Excel detail export). Coordinators receive a copy scoped to assigned stations only.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCoordinatorScopeMode(!coordinatorScopeMode)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
              coordinatorScopeMode
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {coordinatorScopeMode && <Lock className="w-3.5 h-3.5" />}
            Role Scope: {coordinatorScopeMode ? 'Coordinator (Scoped)' : 'Management (All)'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-red-600" />
            Export PDF (Primary)
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 bg-white">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="text-xs text-slate-700 focus:outline-none" />
          </div>

          {!coordinatorScopeMode && (
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
            >
              <option value="ALL">Branch: All Branches</option>
              {BRANCHES.map((b) => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          )}

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={showFailuresOnly} onChange={(e) => setShowFailuresOnly(e.target.checked)} className="rounded" />
            Show Failures Only
          </label>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={criticalAlertsOnly} onChange={(e) => setCriticalAlertsOnly(e.target.checked)} className="rounded" />
            Critical Alerts Only
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500 mr-1">
            Stations {coordinatorScopeMode && '(Locked to assigned)'}:
          </span>
          {STATIONS.map((st) => {
            const active = effectiveStations.includes(st);
            return (
              <button
                key={st}
                type="button"
                disabled={coordinatorScopeMode}
                onClick={() => toggleStation(st)}
                className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#0F2744] text-white border-[#0F2744]'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                } ${coordinatorScopeMode ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {st}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-slate-100">
          <span className="font-semibold text-slate-500 mr-1">Status:</span>
          {ALL_STATUS_OPTIONS.map((st) => (
            <label key={st} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-50 border border-slate-200 cursor-pointer text-[11px]">
              <input
                type="checkbox"
                checked={selectedStatuses.includes(st)}
                onChange={() => toggleStatus(st)}
                className="rounded border-slate-300"
              />
              {st}
            </label>
          ))}
        </div>
      </div>

      {/* Summary Section — 16 KPI Cards */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Summary Section — Key Metrics & KPIs</h2>
          <span className="text-[11px] text-slate-400">Medium/Low failures on PASS reported separately</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {summaryMetrics.map((m) => (
            <div key={m.label} className="rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
              <div className="text-[10px] font-medium text-slate-500 leading-tight">{m.label}</div>
              <div className={`text-sm font-extrabold mt-1 ${m.tone}`}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Section — 16-column Row-Level Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Detail Section — Row-Level Data ({filteredRows.length} buses shown)</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] whitespace-nowrap">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-3">Bus ID</th>
                <th className="py-2.5 px-3">Driver Name</th>
                <th className="py-2.5 px-3">Station</th>
                <th className="py-2.5 px-3">Submitted At</th>
                <th className="py-2.5 px-3">Odometer</th>
                <th className="py-2.5 px-3">Fuel</th>
                <th className="py-2.5 px-3">Overall Result</th>
                <th className="py-2.5 px-3">P / F / N/A</th>
                <th className="py-2.5 px-3">Failed H/M/L</th>
                <th className="py-2.5 px-3">Critical</th>
                <th className="py-2.5 px-3">Dispatcher Status</th>
                <th className="py-2.5 px-3">Follow-up Task</th>
                <th className="py-2.5 px-3">Midday Inspection</th>
                <th className="py-2.5 px-3">SR Numbers</th>
                <th className="py-2.5 px-3">Case Numbers</th>
                <th className="py-2.5 px-3">Approved At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((r) => (
                <tr key={r.busId} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0F2744]">{r.busId}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-800">{r.driverName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.station}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.submittedAt}</td>
                  <td className="py-2.5 px-3 font-mono">{r.odometer ? r.odometer.toLocaleString() : '—'}</td>
                  <td className="py-2.5 px-3">{r.fuelLevel}</td>
                  <td className="py-2.5 px-3">
                    {r.overallResult === 'PASS' ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold">PASS</span>
                    ) : r.overallResult === 'FAIL' ? (
                      <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold">FAIL</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-semibold">NOT INSP.</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-mono">{r.passCount} / {r.failCount} / {r.naCount}</td>
                  <td className="py-2.5 px-3 font-mono">{r.failH}/{r.failM}/{r.failL}</td>
                  <td className="py-2.5 px-3 font-bold text-red-600">{r.criticalAlerts}</td>
                  <td className="py-2.5 px-3 font-semibold">{r.dispatcherStatus}</td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {r.followUpTask.startsWith('FT-') ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0089FF]/10 text-[#0070D2] border border-[#0089FF]/30 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0089FF]" />
                        Follow-up Created · {r.followUpTask}
                      </span>
                    ) : (
                      r.followUpTask
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{r.middayInspection}</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">{r.srNumbers}</td>
                  <td className="py-2.5 px-3 font-mono text-indigo-700">{r.caseNumbers}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.approvedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
