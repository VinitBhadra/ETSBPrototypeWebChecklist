import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowUpDown,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Filter,
  ListChecks,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CriticalAlertItem, FollowUpTask, InspectionSubmission } from '../types';
import { STATIONS } from '../data/mockWebData';
import {
  BusPlate,
  CriticalBellCount,
  DispatcherStatusBadge,
  EscalatedBadge,
  FollowUpCreatedFlag,
  FollowUpStatusBadge,
  PhaseTag,
} from './SharedBadges';

interface DispatcherDashboardProps {
  submissions: InspectionSubmission[];
  alerts: CriticalAlertItem[];
  followUpTasks: FollowUpTask[];
  onOpenInspection: (submissionId: string) => void;
  onOpenAlerts: () => void;
  onOpenFollowUp: (taskId: string) => void;
}

type SortKey = 'busId' | 'driverName' | 'submittedAt';

export const DispatcherDashboard: React.FC<DispatcherDashboardProps> = ({
  submissions,
  alerts,
  followUpTasks,
  onOpenInspection,
  onOpenAlerts,
  onOpenFollowUp,
}) => {
  const [activeTab, setActiveTab] = useState<'QUEUE' | 'FOLLOW_UP'>('QUEUE');
  const [selectedStations, setSelectedStations] = useState<string[]>([...STATIONS]);
  const [dateFilter, setDateFilter] = useState('2026-12-15');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'FOLLOW_UP_CREATED'>('ALL');
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [followUpFlagOnly, setFollowUpFlagOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('submittedAt');
  const [sortAsc, setSortAsc] = useState(true); // Oldest first default
  const [followUpFilter, setFollowUpFilter] = useState<'Open' | 'Closed' | 'All'>('Open');
  const [stationMenuOpen, setStationMenuOpen] = useState(false);

  const unackAlerts = alerts.filter((a) => a.status === 'Awaiting response');
  const escalatedAlertsCount = unackAlerts.filter((a) => a.escalated).length;
  const oldestAlert = unackAlerts[0];

  // KPI metrics
  const pendingCount = submissions.filter((s) => s.dispatcherStatus === 'PENDING').length;
  const approvedCount = submissions.filter((s) => s.dispatcherStatus === 'APPROVED').length;
  const rejectedCount = submissions.filter((s) => s.dispatcherStatus === 'REJECTED').length;
  const busesNotInspected = 38; // Fleet count with no submission today (refreshes every 15m)
  const openTasks = followUpTasks.filter((t) => t.status === 'Open' || t.status === 'Acknowledged');
  const escalatedTasksCount = openTasks.filter((t) => t.escalated).length;

  const toggleStation = (st: string) => {
    setSelectedStations((prev) =>
      prev.includes(st) ? (prev.length > 1 ? prev.filter((x) => x !== st) : prev) : [...prev, st]
    );
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const filteredSubmissions = useMemo(() => {
    return submissions
      .filter((s) => selectedStations.includes(s.station))
      .filter((s) => {
        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'FOLLOW_UP_CREATED') return Boolean(s.followUpTaskId);
        return s.dispatcherStatus === statusFilter;
      })
      .filter((s) => (criticalOnly ? s.criticalAlerts.length > 0 : true))
      .filter((s) => (followUpFlagOnly ? Boolean(s.followUpTaskId) : true))
      .filter((s) => {
        if (searchQuery.trim().length < 2) return true;
        const q = searchQuery.toLowerCase();
        return (
          s.busId.toLowerCase().includes(q) ||
          s.fleetNo.includes(q) ||
          s.driverName.toLowerCase().includes(q) ||
          (s.followUpTaskNo?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'busId') cmp = a.busId.localeCompare(b.busId);
        else if (sortKey === 'driverName') cmp = a.driverName.localeCompare(b.driverName);
        else cmp = a.submittedAt.localeCompare(b.submittedAt);
        return sortAsc ? cmp : -cmp;
      });
  }, [submissions, selectedStations, statusFilter, criticalOnly, followUpFlagOnly, searchQuery, sortKey, sortAsc]);

  const filteredTasks = useMemo(() => {
    return followUpTasks
      .filter((t) => selectedStations.includes(t.station))
      .filter((t) => {
        if (followUpFilter === 'Open') return t.status === 'Open' || t.status === 'Acknowledged';
        if (followUpFilter === 'Closed') return t.status.startsWith('Closed');
        return true;
      })
      .sort((a, b) => b.ageHours - a.ageHours); // Oldest first
  }, [followUpTasks, selectedStations, followUpFilter]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-DSP-001</span>
            <PhaseTag phase="P1" isNew />
            <span className="text-xs text-slate-500">/dispatcher/dashboard</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Dispatcher Dashboard — Inspection Queue & Follow-up Tasks
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Queue holds <span className="font-semibold text-slate-700">Result = FAIL</span> inspections only.{' '}
            <span className="font-semibold text-slate-700">PASS</span> inspections with Medium/Low failures route to the Follow-up Tasks panel below (BR-07).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-1.5 shadow-2xs">
          <span className={`w-2.5 h-2.5 rounded-full ${pendingCount > 0 ? 'bg-red-600 animate-ping' : 'bg-emerald-500'}`} />
          <span>
            Browser Tab Indicator: <strong className="text-slate-800">{pendingCount > 0 ? `${pendingCount} Pending (Red Dot)` : 'Clear'}</strong>
          </span>
        </div>
      </div>

      {/* Live Critical Alert Strip */}
      {unackAlerts.length > 0 && (
        <button
          type="button"
          onClick={onOpenAlerts}
          className="w-full text-left bg-red-600 hover:bg-red-700 text-white rounded-xl p-3.5 shadow-md flex flex-wrap items-center justify-between gap-3 transition cursor-pointer animate-critical-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-800/70">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm tracking-wide">
                  {unackAlerts.length} UNACKNOWLEDGED CRITICAL ALERT{unackAlerts.length > 1 ? 'S' : ''}
                </span>
                {escalatedAlertsCount > 0 && (
                  <span className="px-2 py-0.5 rounded bg-white text-red-700 text-xs font-extrabold">
                    {escalatedAlertsCount} ESCALATED (BR-11)
                  </span>
                )}
              </div>
              {oldestAlert && (
                <p className="text-xs text-red-100 mt-0.5">
                  Oldest: <strong>{oldestAlert.busId}</strong> ({oldestAlert.station}) — Check {oldestAlert.checkRef}: {oldestAlert.checkTitle} · {oldestAlert.elapsedMinutes}m ago
                </p>
              )}
            </div>
          </div>
          <span className="text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg border border-white/25">
            Open Live Alerts (SCR-DSP-003) →
          </span>
        </button>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-amber-500 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending Approval</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{pendingCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">FAIL inspections · refreshes 60s</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Approved Today</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{approvedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Includes partial approvals</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-red-500 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Rejected Today</span>
            <XCircle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">{rejectedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Returned for re-inspection</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-[#070D1E] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Buses Not Inspected</span>
            <AlertOctagon className="w-4 h-4 text-[#070D1E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#070D1E] mt-1">{busesNotInspected}</div>
          <div className="text-[11px] text-slate-400 mt-1">Fleet w/o submission · 15m poll</div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('FOLLOW_UP')}
          className="text-left bg-white hover:bg-slate-50 rounded-xl border border-slate-200 border-l-4 border-l-[#0089FF] p-4 shadow-2xs transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open Follow-up Tasks</span>
            <ClipboardList className="w-4 h-4 text-[#0089FF]" />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl font-extrabold text-[#0089FF]">{openTasks.length}</span>
            {escalatedTasksCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                {escalatedTasksCount} escalated
              </span>
            )}
          </div>
          <div className="text-[11px] text-[#0089FF] font-semibold mt-1">Open Follow-up Tab →</div>
        </button>
      </div>

      {/* Trakzee Screen Tabs: Inspection Queue | Follow-up Tasks */}
      <div className="border-b border-slate-200 flex items-center gap-6">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'QUEUE'}
          onClick={() => setActiveTab('QUEUE')}
          className={`pb-2.5 px-1 border-b-2 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
            activeTab === 'QUEUE'
              ? 'border-[#0089FF] text-[#0089FF]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ListChecks className="w-4 h-4" />
          Inspection Queue
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
              activeTab === 'QUEUE' ? 'bg-[#0089FF]/15 text-[#0070D2]' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {submissions.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'FOLLOW_UP'}
          onClick={() => setActiveTab('FOLLOW_UP')}
          className={`pb-2.5 px-1 border-b-2 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
            activeTab === 'FOLLOW_UP'
              ? 'border-[#0089FF] text-[#0089FF]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Follow-up Tasks
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
              activeTab === 'FOLLOW_UP' ? 'bg-[#0089FF]/15 text-[#0070D2]' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {openTasks.length} Open
          </span>
          {escalatedTasksCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
              {escalatedTasksCount} Escalated
            </span>
          )}
        </button>
      </div>

      {activeTab === 'QUEUE' && (
        <>
          {/* Filters Toolbar */}
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs flex flex-wrap items-center gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setStationMenuOpen(!stationMenuOpen)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            Stations: {selectedStations.length === STATIONS.length ? 'All Stations' : `${selectedStations.length} selected`}
          </button>
          {stationMenuOpen && (
            <div className="absolute z-20 mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-lg p-2 space-y-1">
              <div className="flex justify-between px-2 py-1 text-[11px] text-slate-500 border-b border-slate-100">
                <span>Assigned Stations</span>
                <button
                  type="button"
                  onClick={() => setSelectedStations([...STATIONS])}
                  className="text-blue-600 hover:underline cursor-pointer"
                >
                  Select All
                </button>
              </div>
              {STATIONS.map((st) => (
                <label key={st} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-50 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedStations.includes(st)}
                    onChange={() => toggleStation(st)}
                    className="rounded border-slate-300 text-[#0F2744]"
                  />
                  <span>{st}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 bg-white">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="text-xs text-slate-700 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
        >
          <option value="ALL">Status: All Today</option>
          <option value="PENDING">Status: Pending Approval</option>
          <option value="FOLLOW_UP_CREATED">Status: Follow-up Task Created</option>
          <option value="APPROVED">Status: Approved</option>
          <option value="REJECTED">Status: Rejected</option>
        </select>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={criticalOnly}
            onChange={(e) => setCriticalOnly(e.target.checked)}
            className="rounded border-slate-300 text-red-600"
          />
          Critical only
        </label>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={followUpFlagOnly}
            onChange={(e) => setFollowUpFlagOnly(e.target.checked)}
            className="rounded border-slate-300 text-[#0089FF]"
          />
          Follow-up Created only
        </label>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Bus ID, Driver or FT-Task..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Inspection Approval Queue Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Inspection Queue & Follow-up Flags</h2>
            <p className="text-xs text-slate-500">
              Showing {filteredSubmissions.length} inspection record(s) · Records with M/L failures carry the <strong className="text-[#0070D2]">Follow-up Task Created</strong> flag.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-2">
                  <button type="button" onClick={() => handleSort('busId')} className="inline-flex items-center gap-1 cursor-pointer">
                    Bus / Fleet <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-2">
                  <button type="button" onClick={() => handleSort('driverName')} className="inline-flex items-center gap-1 cursor-pointer">
                    Driver <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-1.5">Station</th>
                <th className="py-2.5 px-1.5">
                  <button type="button" onClick={() => handleSort('submittedAt')} className="inline-flex items-center gap-1 cursor-pointer">
                    Time <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-1.5">Res.</th>
                <th className="py-2.5 px-1.5">H/M/L</th>
                <th className="py-2.5 px-1.5">Crit.</th>
                <th className="py-2.5 px-2">Status & Flag</th>
                <th className="py-2.5 px-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No failed inspections match the current filters.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => {
                  const h = sub.failedPoints.filter((p) => p.severity === 'High').length;
                  const m = sub.failedPoints.filter((p) => p.severity === 'Medium').length;
                  const l = sub.failedPoints.filter((p) => p.severity === 'Low').length;
                  const hasUnack = sub.criticalAlerts.some((a) => a.status === 'Awaiting response');
                  const hasEsc = sub.criticalAlerts.some((a) => a.escalated);

                  return (
                    <tr
                      key={sub.submissionId}
                      onClick={() => {
                        if (sub.followUpTaskId) onOpenFollowUp(sub.followUpTaskId);
                        else onOpenInspection(sub.submissionId);
                      }}
                      className={`hover:bg-[#0089FF]/5 transition cursor-pointer ${
                        sub.followUpTaskId ? 'bg-sky-50/30' : ''
                      }`}
                    >
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <BusPlate busId={sub.busId} subtext={sub.recordNo} />
                      </td>
                      <td className="py-2.5 px-2 text-slate-700 font-medium leading-tight">{sub.driverName}</td>
                      <td className="py-2.5 px-1.5 text-slate-600">{sub.station}</td>
                      <td className="py-2.5 px-1.5 text-slate-600 leading-tight">{sub.submittedTimeLabel}</td>
                      <td className="py-2.5 px-1.5 whitespace-nowrap">
                        {sub.overallResult === 'PASS' ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10.5px]">PASS</span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-bold text-[10.5px]">FAIL</span>
                        )}
                      </td>
                      <td className="py-2.5 px-1.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-semibold ${h > 0 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                          {h}/{m}/{l}
                        </span>
                      </td>
                      <td className="py-2.5 px-1.5 whitespace-nowrap">
                        <CriticalBellCount
                          count={sub.criticalAlerts.length}
                          unacknowledged={hasUnack}
                          escalated={hasEsc}
                        />
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex flex-col items-start gap-1">
                          <DispatcherStatusBadge status={sub.dispatcherStatus} />
                          {sub.followUpTaskNo && sub.followUpTaskId && (
                            <FollowUpCreatedFlag
                              taskNo={sub.followUpTaskNo}
                              closed={sub.dispatcherStatus === 'FOLLOW_UP_CLOSED'}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenFollowUp(sub.followUpTaskId!);
                              }}
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        <span className="text-[#0089FF] font-semibold hover:underline">
                          {sub.followUpTaskId ? 'Task →' : 'Review →'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Follow-up Tasks Tab (NEW in v5.3 / BR-07) */}
      {activeTab === 'FOLLOW_UP' && (
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-indigo-50/50">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-indigo-700" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">Follow-up Tasks — Medium / Low Failures on PASS Inspections</h2>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                  BR-07 · Oct 2026
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Buses are released; Coordinator acknowledges the consolidated task and closes it with Raise Requests or Close – No Action (24h escalation SLA).
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs">
            {(['Open', 'Closed', 'All'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFollowUpFilter(tab)}
                className={`px-3 py-1 rounded-md font-semibold transition cursor-pointer ${
                  followUpFilter === tab ? 'bg-[#0089FF] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-2.5">Task No.</th>
                <th className="py-2.5 px-2.5">Bus</th>
                <th className="py-2.5 px-2.5">Driver</th>
                <th className="py-2.5 px-2.5">Station</th>
                <th className="py-2.5 px-2.5">Created</th>
                <th className="py-2.5 px-2.5">M / L</th>
                <th className="py-2.5 px-2.5">Status</th>
                <th className="py-2.5 px-2.5">Age / Esc.</th>
                <th className="py-2.5 px-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No follow-up tasks in this filter.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const m = task.failedPoints.filter((p) => p.severity === 'Medium').length;
                  const l = task.failedPoints.filter((p) => p.severity === 'Low').length;
                  return (
                    <tr
                      key={task.taskId}
                      onClick={() => onOpenFollowUp(task.taskId)}
                      className={`hover:bg-[#0089FF]/5 transition cursor-pointer ${
                        task.escalated && !task.status.startsWith('Closed') ? 'bg-rose-50/40' : ''
                      }`}
                    >
                      <td className="py-3 px-2.5 font-mono font-bold text-[#0070D2] whitespace-nowrap">{task.taskNo}</td>
                      <td className="py-3 px-2.5 whitespace-nowrap"><BusPlate busId={task.busId} /></td>
                      <td className="py-3 px-2.5 text-slate-700">{task.driverName}</td>
                      <td className="py-3 px-2.5 text-slate-600 whitespace-nowrap">{task.station}</td>
                      <td className="py-3 px-2.5 text-slate-600 leading-tight">{task.createdTimeLabel}</td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                          {m}M/{l}L
                        </span>
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <FollowUpStatusBadge status={task.status} />
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-medium ${task.ageHours >= 24 ? 'text-rose-700 font-bold' : 'text-slate-600'}`}>
                            {task.ageHours}h
                          </span>
                          {task.escalated && <EscalatedBadge compact />}
                        </div>
                      </td>
                      <td className="py-3 px-2.5 text-right whitespace-nowrap">
                        <span className="text-[#0089FF] font-semibold hover:underline">Open →</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};
