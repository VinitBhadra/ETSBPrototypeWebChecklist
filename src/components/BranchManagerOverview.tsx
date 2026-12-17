import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { CriticalAlertItem, FollowUpTask, OpenServiceRequest, StationBusRow } from '../types';
import { BRANCHES, STATION_SUMMARY_STATS } from '../data/mockWebData';
import { EscalatedBadge, FollowUpCreatedFlag, PhaseTag } from './SharedBadges';

interface BranchManagerOverviewProps {
  stationRows: StationBusRow[];
  openSRs: OpenServiceRequest[];
  alerts: CriticalAlertItem[];
  followUpTasks: FollowUpTask[];
  initialStation?: string;
  onOpenReadOnlySubmission: (submissionId: string) => void;
  onOpenFollowUp: (taskId: string) => void;
}

export const BranchManagerOverview: React.FC<BranchManagerOverviewProps> = ({
  stationRows,
  openSRs,
  alerts,
  followUpTasks,
  initialStation,
  onOpenReadOnlySubmission,
  onOpenFollowUp,
}) => {
  const [branchId, setBranchId] = useState(BRANCHES[0].id);
  const [dateFilter, setDateFilter] = useState('2026-12-15');
  const [selectedStation, setSelectedStation] = useState<string>(initialStation || 'Al Quoz');
  const [showEscalationsModal, setShowEscalationsModal] = useState(false);

  const currentBranch = BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];

  const branchStations = useMemo(() => {
    return STATION_SUMMARY_STATS.filter((s) => currentBranch.stations.includes(s.station));
  }, [currentBranch]);

  const activeStation = branchStations.some((s) => s.station === selectedStation)
    ? selectedStation
    : branchStations[0]?.station || 'Al Quoz';

  const totalFleet = branchStations.reduce((acc, s) => acc + s.totalBuses, 0);
  const totalInspected = branchStations.reduce((acc, s) => acc + s.inspected, 0);
  const overallCompliance = totalFleet > 0 ? Math.round((totalInspected / totalFleet) * 100) : 0;
  const branchOpenSRCount = openSRs.filter(
    (sr) => sr.status !== 'Resolved' && currentBranch.stations.includes(sr.station)
  ).length;
  const branchGrounded = branchStations.reduce((acc, s) => acc + s.grounded, 0);
  const branchEscalatedAlerts = alerts.filter(
    (a) => a.escalated && currentBranch.stations.includes(a.station)
  );
  const branchEscalatedTasks = followUpTasks.filter(
    (t) => t.escalated && currentBranch.stations.includes(t.station)
  );
  const branchEscalationsCount = branchEscalatedAlerts.length + branchEscalatedTasks.length;

  const rightPanelRows = useMemo(
    () => stationRows.filter((r) => r.station === activeStation),
    [stationRows, activeStation]
  );

  const handleExportCsv = () => {
    const headers = ['Station', 'Driver Name', 'Bus ID', 'Inspection Status', 'Result', 'Fail H/M/L', 'Critical', 'Dispatcher Status'];
    const lines = rightPanelRows.map((r) => [
      r.station,
      r.driverName,
      r.busId,
      r.inspectionStatus,
      r.result,
      `${r.failH}/${r.failM}/${r.failL}`,
      r.criticalCount,
      r.dispatcherStatus,
    ]);
    const csv = [headers, ...lines].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `branch-overview-${activeStation}-${dateFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-BRN-001</span>
            <PhaseTag phase="P2" />
            <span className="text-xs text-slate-500">/branch-manager/overview</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Branch Manager — Multi-Station Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Two-panel compliance monitor across all stations in the branch (read-only).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#0F2744]"
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 bg-white">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="text-xs text-slate-700 focus:outline-none" />
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-red-600" />
            Export PDF
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* 5 Branch KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Branch Total Fleet</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalFleet}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{branchStations.length} stations</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Overall Compliance</div>
          <div
            className={`text-2xl font-extrabold mt-1 ${
              overallCompliance >= 90 ? 'text-emerald-600' : overallCompliance >= 70 ? 'text-amber-600' : 'text-red-600'
            }`}
          >
            {overallCompliance}%
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{totalInspected} / {totalFleet} inspected</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Open Service Requests</div>
          <div className="text-2xl font-extrabold text-sky-700 mt-1">{branchOpenSRCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">MRO SR feed (A11)</div>
        </div>

        <div className={`bg-white rounded-xl border p-4 shadow-2xs ${branchGrounded > 0 ? 'border-red-300 bg-red-50/30' : 'border-slate-200'}`}>
          <div className="text-xs text-slate-500 font-medium">Buses Grounded</div>
          <div className={`text-2xl font-extrabold mt-1 ${branchGrounded > 0 ? 'text-red-600' : 'text-slate-900'}`}>
            {branchGrounded}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Failed & not cleared</div>
        </div>

        <button
          type="button"
          onClick={() => setShowEscalationsModal(true)}
          className={`text-left bg-white rounded-xl border p-4 shadow-2xs transition cursor-pointer ${
            branchEscalationsCount > 0 ? 'border-rose-300 bg-rose-50/40 hover:bg-rose-50' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Escalations Today</span>
            <AlertTriangle className={`w-4 h-4 ${branchEscalationsCount > 0 ? 'text-rose-600' : 'text-slate-400'}`} />
          </div>
          <div className={`text-2xl font-extrabold mt-1 ${branchEscalationsCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {branchEscalationsCount}
          </div>
          <div className="text-[11px] text-rose-700 font-medium mt-0.5">Click to view list →</div>
        </button>
      </div>

      {/* Two-Panel Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Panel — Station List */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-900">Stations in Branch</h2>
            <p className="text-xs text-slate-500">Select a station to inspect its bus roster</p>
          </div>
          <div className="divide-y divide-slate-100">
            {branchStations.map((st) => {
              const pct = Math.round((st.inspected / st.totalBuses) * 100);
              const barCls = pct >= 90 ? 'bg-emerald-600' : pct >= 70 ? 'bg-amber-500' : 'bg-red-600';
              const isSelected = st.station === activeStation;
              return (
                <button
                  key={st.station}
                  type="button"
                  onClick={() => setSelectedStation(st.station)}
                  className={`w-full text-left p-4 transition cursor-pointer ${
                    isSelected ? 'bg-blue-50/80 border-l-4 border-l-[#0F2744]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{st.station}</span>
                    <span
                      className={`text-xs font-extrabold ${
                        pct >= 90 ? 'text-emerald-700' : pct >= 70 ? 'text-amber-700' : 'text-red-700'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 mt-2 overflow-hidden">
                    <div className={`h-full rounded-full ${barCls}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                    <span>
                      Inspected: <strong className="text-slate-700">{st.inspected}/{st.totalBuses}</strong>
                    </span>
                    <span className="text-red-600 font-semibold">{st.withFailures} failures</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Panel — Station Detail */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">{activeStation} — Station Detail (Read-Only)</h2>
              <p className="text-xs text-slate-500">Identical live columns to SCR-SUP-001; click any submitted row for detail</p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2744] hover:underline cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="modern-table-header text-[11px] uppercase">
                  <th className="py-2.5 px-4">Driver Name</th>
                  <th className="py-2.5 px-4">Bus ID</th>
                  <th className="py-2.5 px-4">Inspection Status</th>
                  <th className="py-2.5 px-4">Result</th>
                  <th className="py-2.5 px-4">Fail (H/M/L)</th>
                  <th className="py-2.5 px-4">Critical</th>
                  <th className="py-2.5 px-4">Dispatcher Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rightPanelRows.map((row) => (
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
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {row.inspectionStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {row.result === 'PASS' ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[11px]">PASS</span>
                      ) : row.result === 'FAIL' ? (
                        <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold text-[11px]">FAIL</span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {row.inspectionStatus === 'NOT SUBMITTED' ? '-' : `${row.failH}/${row.failM}/${row.failL}`}
                    </td>
                    <td className="py-3 px-4">
                      {row.criticalCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                          <Bell className="w-3 h-3" /> {row.criticalCount}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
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

      {/* Escalations Modal */}
      {showEscalationsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                Branch Escalations Today ({branchEscalationsCount})
              </h3>
              <button
                type="button"
                onClick={() => setShowEscalationsModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-2.5 max-h-80 overflow-y-auto text-xs">
              {branchEscalatedAlerts.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-900">Critical Alert · {a.busId} ({a.station})</span>
                    <EscalatedBadge compact />
                  </div>
                  <div className="text-rose-800">Check {a.checkRef}: {a.checkTitle}</div>
                  <div className="text-[11px] text-rose-600">Escalated at {a.escalatedAt} (30m unacknowledged)</div>
                </div>
              ))}
              {branchEscalatedTasks.map((t) => (
                <div key={t.taskId} className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-900">Follow-up Task {t.taskNo} · {t.busId} ({t.station})</span>
                    <EscalatedBadge compact />
                  </div>
                  <div className="text-amber-800">{t.failedPoints.length} Medium/Low failure(s) · Age {t.ageHours}h</div>
                  <div className="text-[11px] text-amber-700">Escalated at {t.escalatedAt} (24h unacknowledged)</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
