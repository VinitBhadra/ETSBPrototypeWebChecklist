import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Calendar,
  ExternalLink,
  TrendingUp,
} from 'lucide-react';
import {
  CriticalAlertItem,
  FollowUpTask,
  InspectionSubmission,
  OpenServiceRequest,
} from '../types';
import {
  STATION_SUMMARY_STATS,
  WGT_003_SERIES_7D,
  WGT_007_TREND_7D,
} from '../data/mockWebData';
import { PhaseTag } from './SharedBadges';

interface ManagementDashboardProps {
  submissions: InspectionSubmission[];
  alerts: CriticalAlertItem[];
  followUpTasks: FollowUpTask[];
  openSRs: OpenServiceRequest[];
  onDrillToDispatcher: () => void;
  onDrillToStation: (station: string) => void;
}

export const ManagementDashboard: React.FC<ManagementDashboardProps> = ({
  submissions,
  alerts,
  followUpTasks,
  openSRs,
  onDrillToDispatcher,
  onDrillToStation,
}) => {
  const [globalDate, setGlobalDate] = useState('2026-12-15');
  const [wgt3Range, setWgt3Range] = useState<'7D' | '30D' | '90D' | 'Custom'>('7D');
  const [wgt7Range, setWgt7Range] = useState<'7d' | '30d' | '90d' | 'Custom'>('7d');
  const [showPassRate, setShowPassRate] = useState(true);
  const [hoveredWgt3, setHoveredWgt3] = useState<number | null>(null);
  const [hoveredWgt7, setHoveredWgt7] = useState<number | null>(null);
  const [drillModal, setDrillModal] = useState<{ title: string; body: React.ReactNode } | null>(null);

  // Live calculations for WGT-006
  const pendingSubs = submissions.filter((s) => s.dispatcherStatus === 'PENDING');
  const oldestPendingMins = pendingSubs.reduce((max, s) => Math.max(max, s.minutesAgo), 0);
  const unackCrit = alerts.filter((a) => a.status === 'Awaiting response');
  const escCrit = unackCrit.filter((a) => a.escalated);
  const openTasks = followUpTasks.filter((t) => t.status === 'Open' || t.status === 'Acknowledged');
  const escTasks = openTasks.filter((t) => t.escalated);

  // WGT-001 Donut segments (per FRS 11.1 sample: 312 Ready, 54 Pending, 34 Not Inspected = 400)
  const readyCount = 312;
  const pendingReviewCount = 54;
  const notInspectedCount = 34;
  const totalFleet = readyCount + pendingReviewCount + notInspectedCount;
  const readinessPct = Math.round((readyCount / totalFleet) * 100); // 78%

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const readyArc = (readyCount / totalFleet) * circumference;
  const pendingArc = (pendingReviewCount / totalFleet) * circumference;
  const notInspArc = (notInspectedCount / totalFleet) * circumference;

  // WGT-002 Stations sorted ascending by Inspected % (worst at top)
  const wgt2Stations = [
    { station: 'International City', total: 48, inspected: 31, notInspected: 17, pct: 65 },
    { station: 'Al Nahda', total: 55, inspected: 44, notInspected: 11, pct: 80 },
    { station: 'Abu Hail', total: 60, inspected: 52, notInspected: 8, pct: 87 },
    { station: 'Deira', total: 72, inspected: 68, notInspected: 4, pct: 94 },
    { station: 'Al Quoz', total: 85, inspected: 82, notInspected: 3, pct: 96 },
  ];

  // WGT-003 data
  const wgt3Data =
    wgt3Range === '7D'
      ? WGT_003_SERIES_7D
      : WGT_003_SERIES_7D.map((d, idx) => ({
          ...d,
          date: `Wk ${idx + 1}`,
          high: d.high * (wgt3Range === '30D' ? 4 : 11),
          medium: d.medium * (wgt3Range === '30D' ? 4 : 11),
          low: d.low * (wgt3Range === '30D' ? 4 : 11),
          critical: d.critical * (wgt3Range === '30D' ? 3 : 8),
        }));
  const maxWgt3 = Math.max(...wgt3Data.map((d) => d.high + d.medium + d.low), 40);
  const wgt3Avg = Math.round(
    wgt3Data.reduce((s, d) => s + d.high + d.medium + d.low, 0) / wgt3Data.length
  );

  // WGT-004 Open SRs (unresolved only, max 10 rows)
  const visibleSRs = openSRs.filter((sr) => sr.status !== 'Resolved').slice(0, 10);

  // WGT-007 Trend Line SVG geometry
  const trendData = WGT_007_TREND_7D;
  const chartW = 760;
  const chartH = 220;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const xFor = (i: number) => padL + (i / (trendData.length - 1)) * innerW;
  const yFor = (val: number) => padT + ((100 - val) / 100) * innerH;

  const compliancePoints = trendData.map((d, i) => `${xFor(i)},${yFor(d.compliance)}`).join(' ');
  const passRatePoints = trendData.map((d, i) => `${xFor(i)},${yFor(d.passRate)}`).join(' ');
  const yTarget = yFor(95);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-MGT-001</span>
            <PhaseTag phase="P2" isNew />
            <span className="text-xs text-slate-500">/management/dashboard</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Management Dashboard — Fleet Readiness & Compliance (7 Widgets)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Fleet-wide read-only monitoring surface. Includes v5.3 update: WGT-003 uses High / Medium / Low severity series instead of Mechanical / Technical.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs text-slate-500">Date:</span>
          <input
            type="date"
            value={globalDate}
            onChange={(e) => setGlobalDate(e.target.value)}
            className="text-xs font-semibold text-slate-800 focus:outline-none"
          />
        </div>
      </div>

      {/* Top Row: WGT-001 (spans 2 cols) + WGT-005 + WGT-006 */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* WGT-001: Fleet Readiness Gauge */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono font-bold text-slate-400">WGT-001</span>
              <h2 className="text-sm font-bold text-slate-900">Fleet Readiness Gauge</h2>
            </div>
            <span className="text-[11px] text-slate-400">Auto-poll: 5 min</span>
          </div>

          <div className="flex flex-wrap items-center justify-around gap-5 py-3">
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="18"
                  strokeDasharray={`${notInspArc} ${circumference}`}
                  strokeDashoffset={-(readyArc + pendingArc)}
                  className="cursor-pointer hover:opacity-80"
                  onClick={() =>
                    setDrillModal({
                      title: 'WGT-001 Drill-down: Not Inspected (34 buses)',
                      body: (
                        <p className="text-xs text-slate-600">
                          34 active buses across Al Quoz (3), Deira (4), Abu Hail (8), Al Nahda (11), International City (17) have no submitted inspection for {globalDate}.
                        </p>
                      ),
                    })
                  }
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="18"
                  strokeDasharray={`${pendingArc} ${circumference}`}
                  strokeDashoffset={-readyArc}
                  className="cursor-pointer hover:opacity-80"
                  onClick={() =>
                    setDrillModal({
                      title: 'WGT-001 Drill-down: Pending / In-Review (54 buses)',
                      body: (
                        <p className="text-xs text-slate-600">
                          54 buses failed inspection and are awaiting Dispatcher review or workshop clearance.
                        </p>
                      ),
                    })
                  }
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="18"
                  strokeDasharray={`${readyArc} ${circumference}`}
                  strokeDashoffset={0}
                  className="cursor-pointer hover:opacity-80"
                  onClick={() =>
                    setDrillModal({
                      title: 'WGT-001 Drill-down: Approved / Ready (312 buses)',
                      body: (
                        <p className="text-xs text-slate-600">
                          312 buses passed inspection or were approved by Dispatcher and are cleared for school trips.
                        </p>
                      ),
                    })
                  }
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`text-3xl font-extrabold ${
                    readinessPct >= 90 ? 'text-emerald-600' : readinessPct >= 70 ? 'text-amber-600' : 'text-red-600'
                  }`}
                >
                  {readinessPct}%
                </span>
                <span className="text-[11px] font-medium text-slate-500">Readiness</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs min-w-[200px]">
              <button
                type="button"
                onClick={() =>
                  setDrillModal({
                    title: 'Approved / Ready Buses (312)',
                    body: <p className="text-xs text-slate-600">78% of active fleet (400) is ready for dispatch.</p>,
                  })
                }
                className="w-full flex items-center justify-between gap-4 p-2 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-emerald-600" /> Approved / Ready
                </span>
                <span className="font-bold text-slate-900">{readyCount} (78%)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setDrillModal({
                    title: 'Pending / In-Review Buses (54)',
                    body: <p className="text-xs text-slate-600">13% of fleet awaiting approval or clearance.</p>,
                  })
                }
                className="w-full flex items-center justify-between gap-4 p-2 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-amber-500" /> Pending / In-Review
                </span>
                <span className="font-bold text-slate-900">{pendingReviewCount} (13%)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setDrillModal({
                    title: 'Not Inspected Buses (34)',
                    body: <p className="text-xs text-slate-600">9% of fleet with no submission yet today.</p>,
                  })
                }
                className="w-full flex items-center justify-between gap-4 p-2 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-slate-300" /> Not Inspected
                </span>
                <span className="font-bold text-slate-900">{notInspectedCount} (9%)</span>
              </button>
              <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-800 px-2">
                <span>TOTAL FLEET</span>
                <span>{totalFleet}</span>
              </div>
            </div>
          </div>
        </div>

        {/* WGT-005: Buses Grounded / Out of Service */}
        <button
          type="button"
          onClick={() =>
            setDrillModal({
              title: 'WGT-005 — Grounded / Out-of-Service Buses (7)',
              body: (
                <div className="space-y-2 text-xs">
                  <p className="text-slate-600">
                    Buses where Overall Result = FAIL and linked SR is not Resolved (or no SR exists), not yet re-inspected and passed.
                  </p>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {visibleSRs.slice(0, 5).map((sr) => (
                      <div key={sr.srId} className="p-2.5 flex items-center justify-between">
                        <div>
                          <strong className="text-slate-900">{sr.busId}</strong> · {sr.station}
                          <div className="text-[11px] text-slate-500">{sr.issueSummary}</div>
                        </div>
                        <span className="font-mono font-bold text-red-700">{sr.srId} ({sr.ageHours}h)</span>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            })
          }
          className="text-left bg-white hover:bg-slate-50/70 rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between transition cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold text-slate-400">WGT-005</span>
              <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-bold">
                ↑ +40% vs 7d avg (5)
              </span>
            </div>
            <h2 className="text-sm font-bold text-slate-900 mt-1">Buses Grounded / Out of Service</h2>
            <div className="text-4xl font-extrabold text-red-600 mt-3">7</div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs mt-4">
            <div className="flex justify-between">
              <span className="text-slate-500">Longest Grounded:</span>
              <span className="font-bold text-red-700">31h · ET-0412 (SLA Breach)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Most Affected:</span>
              <span className="font-bold text-slate-800">Al Nahda (3 buses)</span>
            </div>
          </div>
        </button>

        {/* WGT-006: Pending Dispatcher Approvals */}
        <button
          type="button"
          onClick={onDrillToDispatcher}
          className={`text-left bg-white hover:bg-slate-50/70 rounded-xl border p-5 shadow-2xs flex flex-col justify-between transition cursor-pointer ${
            oldestPendingMins > 60
              ? 'border-red-500 ring-1 ring-red-200'
              : oldestPendingMins > 30
              ? 'border-amber-400 animate-amber-pulse'
              : 'border-slate-200'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold text-slate-400">WGT-006 · LIVE</span>
              {unackCrit.length > 0 && (
                <span
                  title={`${escCrit.length} escalated`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold"
                >
                  <Bell className="w-3 h-3" /> {unackCrit.length} critical
                </span>
              )}
            </div>
            <h2 className="text-sm font-bold text-slate-900 mt-1">Pending Dispatcher Approvals</h2>
            <div className="text-4xl font-extrabold text-[#0F2744] mt-3">{pendingSubs.length}</div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs mt-4">
            <div className={`font-semibold ${oldestPendingMins > 60 ? 'text-red-600' : oldestPendingMins > 30 ? 'text-amber-600' : 'text-slate-600'}`}>
              Oldest: {oldestPendingMins} min ago
            </div>
            <div className="text-slate-600">
              Follow-up tasks: <strong>{openTasks.length} open</strong>{' '}
              {escTasks.length > 0 && (
                <span className="text-red-600 font-bold">({escTasks.length} escalated)</span>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* Middle Row: WGT-002 & WGT-003 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* WGT-002: Inspection Completion by Station */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono font-bold text-slate-400">WGT-002</span>
              <h2 className="text-sm font-bold text-slate-900">Inspection Completion by Station</h2>
              <p className="text-[11px] text-slate-500">Sorted ascending (worst station at top). Click any bar to drill into Branch view.</p>
            </div>
            <span className="text-[11px] text-slate-400">Refresh: 10m</span>
          </div>

          <div className="space-y-3">
            {wgt2Stations.map((st) => {
              const widthPct = (st.total / 85) * 100;
              const inspectedRatio = (st.inspected / st.total) * 100;
              return (
                <button
                  key={st.station}
                  type="button"
                  onClick={() => onDrillToStation(st.station)}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800 group-hover:text-blue-700 flex items-center gap-1.5">
                      {st.pct < 70 && <AlertTriangle className="w-3.5 h-3.5 text-red-600" />}
                      {st.station}
                    </span>
                    <span className="text-slate-500">
                      {st.inspected}/{st.total} ·{' '}
                      <strong className={st.pct < 70 ? 'text-red-600' : 'text-slate-900'}>{st.pct}%</strong>
                    </span>
                  </div>
                  <div className="h-5 bg-slate-100 rounded-md overflow-hidden flex" style={{ width: `${Math.max(widthPct, 55)}%` }}>
                    <div
                      className="h-full bg-[#0089FF] group-hover:bg-[#0073d6] transition-all"
                      style={{ width: `${inspectedRatio}%` }}
                      title={`Inspected: ${st.inspected}`}
                    />
                    <div
                      className="h-full bg-slate-300"
                      style={{ width: `${100 - inspectedRatio}%` }}
                      title={`Not Inspected: ${st.notInspected}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 rounded-xs bg-[#0089FF]" /> Inspected</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 rounded-xs bg-slate-300" /> Not Inspected</span>
          </div>
        </div>

        {/* WGT-003: Failure Breakdown by Severity (Stacked Column) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold text-slate-400">WGT-003</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                  v5.3: High / Med / Low
                </span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">Failure Breakdown by Severity</h2>
            </div>

            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-[11px]">
              {(['7D', '30D', '90D', 'Custom'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setWgt3Range(r)}
                  className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                    wgt3Range === r ? 'bg-[#0F2744] text-white' : 'text-slate-600'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Stacked Bar Chart */}
          <div className="relative h-52 pt-4 pb-6 px-2 flex items-end justify-between gap-2 border-b border-slate-200">
            {/* Dashed 7-day Avg reference line */}
            <div
              className="absolute left-0 right-0 border-t-2 border-dashed border-[#070D1E]/50 pointer-events-none flex justify-start"
              style={{ bottom: `${24 + (wgt3Avg / maxWgt3) * 155}px` }}
            >
              <span className="text-[10px] font-bold text-[#070D1E] bg-white/95 px-1.5 rounded -mt-4 ml-1 shadow-2xs border border-slate-200">
                7d Avg: {wgt3Avg}
              </span>
            </div>

            {wgt3Data.map((d, idx) => {
              const total = d.high + d.medium + d.low;
              const hPx = (d.high / maxWgt3) * 155;
              const mPx = (d.medium / maxWgt3) * 155;
              const lPx = (d.low / maxWgt3) * 155;
              return (
                <div
                  key={d.date}
                  onMouseEnter={() => setHoveredWgt3(idx)}
                  onMouseLeave={() => setHoveredWgt3(null)}
                  onClick={() =>
                    setDrillModal({
                      title: `WGT-003 Drill-down — ${d.date} (${total} failed checks)`,
                      body: (
                        <div className="text-xs space-y-1.5">
                          <div>High: <strong className="text-red-600">{d.high}</strong> (Critical: <strong>{d.critical}</strong>)</div>
                          <div>Medium: <strong className="text-amber-600">{d.medium}</strong></div>
                          <div>Low: <strong className="text-emerald-600">{d.low}</strong></div>
                        </div>
                      ),
                    })
                  }
                  className="relative flex-1 flex flex-col items-center cursor-pointer group"
                >
                  {hoveredWgt3 === idx && (
                    <div className="absolute -top-16 z-10 bg-slate-900 text-white rounded-lg p-2 text-[10px] whitespace-nowrap shadow-lg">
                      <div className="font-bold">{d.date} · Total {total}</div>
                      <div>High: {d.high} ({d.critical} Critical) · Med: {d.medium} · Low: {d.low}</div>
                    </div>
                  )}
                  <span className="text-[10px] font-bold text-slate-600 mb-1">{total}</span>
                  <div className="w-8 sm:w-10 rounded-t overflow-hidden flex flex-col-reverse group-hover:opacity-90">
                    <div className="bg-red-600" style={{ height: `${hPx}px` }} />
                    <div className="bg-amber-500" style={{ height: `${mPx}px` }} />
                    <div className="bg-emerald-500" style={{ height: `${lPx}px` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1.5">{d.date}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-red-600" /> High</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Medium</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Low</span>
            </div>
            <span>N/A answers excluded</span>
          </div>
        </div>
      </div>

      {/* WGT-004: Open Service Requests Tracker + WGT-007: Compliance Trend Line */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-400">WGT-004</span>
            <h2 className="text-sm font-bold text-slate-900">
              Open Service Requests Tracker (MRO SRs Only — Max 10 Rows)
            </h2>
            <p className="text-[11px] text-slate-500">
              Oldest first; SLA Alert (&gt; 24h) highlighted with red left border. Salesforce Cases are excluded here.
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-700">{visibleSRs.length} Open / In Progress</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="modern-table-header text-[11px] uppercase">
                <th className="py-2.5 px-4">SR ID</th>
                <th className="py-2.5 px-4">Bus ID</th>
                <th className="py-2.5 px-4">Station</th>
                <th className="py-2.5 px-4">Issue Summary</th>
                <th className="py-2.5 px-4">Workshop</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Age</th>
                <th className="py-2.5 px-4 text-right">MRO Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleSRs.map((sr) => {
                const isSlaBreach = sr.ageHours > 24;
                return (
                  <tr
                    key={sr.srId}
                    onClick={() =>
                      setDrillModal({
                        title: `External MRO Application — ${sr.srId}`,
                        body: (
                          <div className="text-xs space-y-1.5">
                            <div><strong>Bus:</strong> {sr.busId} ({sr.station})</div>
                            <div><strong>Issue:</strong> {sr.issueSummary}</div>
                            <div><strong>Workshop:</strong> {sr.workshop}</div>
                            <div><strong>Status:</strong> {sr.status} · Created {sr.createdAt}</div>
                          </div>
                        ),
                      })
                    }
                    className={`hover:bg-slate-50 cursor-pointer ${
                      isSlaBreach ? 'border-l-4 border-l-red-600 bg-red-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono font-bold text-[#0F2744]">{sr.srId}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{sr.busId}</td>
                    <td className="py-3 px-4 text-slate-600">{sr.station}</td>
                    <td className="py-3 px-4 text-slate-700">{sr.issueSummary}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                        {sr.workshop || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          sr.status === 'Open' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {sr.status}
                      </span>
                    </td>
                    <td className={`py-3 px-4 font-bold ${isSlaBreach ? 'text-red-600' : 'text-slate-700'}`}>
                      {sr.ageHours}h {isSlaBreach && '⚠'}
                    </td>
                    <td className="py-3 px-4 text-right text-blue-700">
                      <ExternalLink className="w-3.5 h-3.5 inline" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* WGT-007: Compliance Trend Line (Full-width) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-400">WGT-007</span>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0F2744]" />
              Fleet Compliance Trend Line (95% Management Target)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showPassRate}
                onChange={(e) => setShowPassRate(e.target.checked)}
                className="rounded border-slate-300"
              />
              Show Pass Rate %
            </label>
            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-[11px]">
              {(['7d', '30d', '90d', 'Custom'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setWgt7Range(r)}
                  className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                    wgt7Range === r ? 'bg-[#0F2744] text-white' : 'text-slate-600'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[600px] h-56">
            {/* Grid lines at 70%, 85%, 95% */}
            {[70, 85, 95].map((pct) => {
              const y = yFor(pct);
              return (
                <g key={pct}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke={pct === 95 ? '#f97316' : '#e2e8f0'}
                    strokeWidth={pct === 95 ? 1.5 : 1}
                    strokeDasharray={pct === 95 ? '5,4' : undefined}
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill={pct === 95 ? '#ea580c' : '#64748b'}
                    fontWeight={pct === 95 ? 'bold' : 'normal'}
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}

            {/* Red shaded gap below 95% target */}
            <polygon
              fill="rgba(239, 68, 68, 0.12)"
              points={`${xFor(0)},${yTarget} ${compliancePoints} ${xFor(trendData.length - 1)},${yTarget}`}
            />

            {/* Secondary dotted Pass Rate line */}
            {showPassRate && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="3,4"
                points={passRatePoints}
              />
            )}

            {/* Primary Compliance % solid navy line */}
            <polyline fill="none" stroke="#0F2744" strokeWidth="2.8" points={compliancePoints} />

            {/* Interactive Data Points */}
            {trendData.map((d, i) => {
              const cx = xFor(i);
              const cy = yFor(d.compliance);
              return (
                <g
                  key={d.date}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredWgt7(i)}
                  onMouseLeave={() => setHoveredWgt7(null)}
                  onClick={() =>
                    setDrillModal({
                      title: `WGT-007 Daily Breakdown — ${d.date}`,
                      body: (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between font-bold text-slate-800 border-b pb-1.5">
                            <span>Fleet Compliance: {d.compliance}%</span>
                            <span>Pass Rate: {d.passRate}%</span>
                            <span>Inspected: {d.totalInspected}/400</span>
                          </div>
                          {STATION_SUMMARY_STATS.map((s) => (
                            <div key={s.station} className="flex justify-between py-1">
                              <span>{s.station}</span>
                              <span className="font-semibold">{Math.round((s.inspected / s.totalBuses) * 100)}%</span>
                            </div>
                          ))}
                        </div>
                      ),
                    })
                  }
                >
                  <circle cx={cx} cy={cy} r={hoveredWgt7 === i ? 6 : 4} fill="#0F2744" stroke="#fff" strokeWidth="1.5" />
                  <text x={cx} y={chartH - 8} textAnchor="middle" fontSize="10" fill="#64748b">
                    {d.date}
                  </text>
                  {hoveredWgt7 === i && (
                    <g transform={`translate(${Math.min(Math.max(cx - 65, padL), chartW - 150)}, ${Math.max(cy - 44, 4)})`}>
                      <rect width="135" height="36" rx="6" fill="#0f172a" />
                      <text x="8" y="14" fill="#fff" fontSize="10" fontWeight="bold">
                        {d.date}: {d.compliance}% (Gap {d.compliance - 95}%)
                      </text>
                      <text x="8" y="28" fill="#93c5fd" fontSize="9">
                        Pass Rate: {d.passRate}% · {d.totalInspected} buses
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-[#0F2744]" /> Fleet Compliance %</span>
          <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 border-t-2 border-dashed border-orange-500" /> 95% Target</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 bg-red-500/20 border border-red-300" /> Gap Below Target</span>
          {showPassRate && <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 border-t-2 border-dotted border-sky-400" /> Pass Rate %</span>}
        </div>
      </div>

      {/* Drill-down Modal */}
      {drillModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4 text-blue-600" />
                {drillModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setDrillModal(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
            </div>
            {drillModal.body}
          </div>
        </div>
      )}
    </div>
  );
};
