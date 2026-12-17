import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { InspectionSubmission } from '../types';
import {
  CriticalBadge,
  DispatcherStatusBadge,
  EscalatedBadge,
  IntegrationChip,
  PhaseTag,
  PhotoThumbnails,
  SeverityBadge,
} from './SharedBadges';

interface InspectionDetailViewProps {
  submission: InspectionSubmission;
  allSubmissions: InspectionSubmission[];
  readOnly?: boolean;
  onSelectSubmission: (id: string) => void;
  onBack: () => void;
  onApproveAll: (submissionId: string, remarks: string) => void;
  onApproveSelected: (submissionId: string, selectedRefs: string[], remarks: string) => void;
  onReject: (submissionId: string, remarks: string) => void;
  onRetryIntegration: (submissionId: string, rowId: string) => void;
  onPreviewPhoto: (src: string, caption: string) => void;
}

export const InspectionDetailView: React.FC<InspectionDetailViewProps> = ({
  submission,
  allSubmissions,
  readOnly = false,
  onSelectSubmission,
  onBack,
  onApproveAll,
  onApproveSelected,
  onReject,
  onRetryIntegration,
  onPreviewPhoto,
}) => {
  const [selectedRefs, setSelectedRefs] = useState<string[]>([]);
  const [remarks, setRemarks] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [showPassed, setShowPassed] = useState(false);
  const [showNa, setShowNa] = useState(false);
  const [confirmModal, setConfirmModal] = useState<null | 'APPROVE_ALL' | 'APPROVE_SELECTED' | 'REJECT'>(null);

  const isActionable = !readOnly && submission.dispatcherStatus === 'PENDING';

  // Group failed points by category
  const groupedFailed = useMemo(() => {
    const map = new Map<string, typeof submission.failedPoints>();
    submission.failedPoints.forEach((fp) => {
      const list = map.get(fp.category) || [];
      list.push(fp);
      map.set(fp.category, list);
    });
    return Array.from(map.entries());
  }, [submission.failedPoints]);

  const toggleRef = (ref: string) => {
    setSelectedRefs((prev) => (prev.includes(ref) ? prev.filter((r) => r !== ref) : [...prev, ref]));
  };

  const handleActionClick = (action: 'APPROVE_ALL' | 'APPROVE_SELECTED' | 'REJECT') => {
    if (action === 'REJECT' && !remarks.trim()) {
      setRejectError('Dispatcher remarks are mandatory when rejecting an inspection (BR-08).');
      return;
    }
    setRejectError('');
    setConfirmModal(action);
  };

  const executeConfirmedAction = () => {
    if (confirmModal === 'APPROVE_ALL') {
      onApproveAll(submission.submissionId, remarks.trim());
    } else if (confirmModal === 'APPROVE_SELECTED') {
      onApproveSelected(submission.submissionId, selectedRefs, remarks.trim());
    } else if (confirmModal === 'REJECT') {
      onReject(submission.submissionId, remarks.trim());
    }
    setConfirmModal(null);
    setSelectedRefs([]);
  };

  const routableCount = submission.failedPoints.filter((p) => p.route !== 'NONE').length;

  return (
    <div className="space-y-5 pb-24">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F2744] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <span className="text-slate-300">|</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
              {readOnly ? 'SCR-SUP-001 Detail (Read-Only)' : 'SCR-DSP-002'}
            </span>
            {!readOnly && <PhaseTag phase="P1" />}
            <span className="text-xs text-slate-500">/dispatcher/inspection/{submission.submissionId}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Inspection Approval — {submission.busId} ({submission.recordNo})
          </h1>
        </div>

        {/* Quick switcher across submissions */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Switch inspection:</span>
          <select
            value={submission.submissionId}
            onChange={(e) => {
              setSelectedRefs([]);
              setRemarks('');
              setRejectError('');
              onSelectSubmission(e.target.value);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
          >
            {allSubmissions.map((s) => (
              <option key={s.submissionId} value={s.submissionId}>
                {s.busId} · {s.driverName} ({s.dispatcherStatus})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section A: Bus & Driver Details */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-red-600 text-white font-bold text-xs">OVERALL: {submission.overallResult}</span>
            <DispatcherStatusBadge status={submission.dispatcherStatus} />
            {submission.partialApproval && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                Partial Approval
              </span>
            )}
          </div>
          <div className="text-xs text-slate-500">
            Submitted: <strong className="text-slate-800">{submission.submittedTimeLabel}</strong> · Record No:{' '}
            <strong className="font-mono text-slate-800">{submission.recordNo}</strong>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
          <div>
            <div className="text-slate-400 font-medium">Bus / Fleet / Plate</div>
            <div className="font-bold text-slate-900 mt-0.5">{submission.busId}</div>
            <div className="text-slate-500">{submission.plateNo} · {submission.internalNo}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Driver Name & ID</div>
            <div className="font-bold text-slate-900 mt-0.5">{submission.driverName}</div>
            <div className="text-slate-500">{submission.driverId}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Station</div>
            <div className="font-bold text-slate-900 mt-0.5">{submission.station}</div>
            <div className="text-slate-500">{submission.branch}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Odometer (sent to MRO)</div>
            <div className="font-bold text-slate-900 mt-0.5">{submission.odometer.toLocaleString()} km</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Fuel Level</div>
            <div className="font-bold text-slate-900 mt-0.5">{submission.fuelLevel}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Summary Counts</div>
            <div className="font-bold text-slate-900 mt-0.5">
              <span className="text-emerald-600">{submission.passCount} Pass</span> ·{' '}
              <span className="text-red-600">{submission.failedPoints.length} Fail</span> ·{' '}
              <span className="text-slate-500">{submission.naCount} N/A</span>
            </div>
          </div>
        </div>

        {submission.driverRemarks && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-700">
            <span className="font-semibold text-slate-800">Driver Pre-Inspection Remarks: </span>
            {submission.driverRemarks}
          </div>
        )}

        {/* Critical Alerts linked to this inspection */}
        {submission.criticalAlerts.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold text-red-700 uppercase tracking-wide flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Critical Alerts Raised ({submission.criticalAlerts.length})
            </div>
            {submission.criticalAlerts.map((al) => (
              <div
                key={al.id}
                className={`rounded-lg border p-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
                  al.status === 'Awaiting response'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : al.status === 'Acknowledged'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                <div>
                  <span className="font-bold">Check {al.checkRef}: {al.checkTitle}</span>
                  <div className="text-[11px] mt-0.5 opacity-85">
                    Raised at {al.raisedAt} ({al.elapsedMinutes}m ago)
                    {al.acknowledgedBy && ` · Acknowledged by ${al.acknowledgedBy} at ${al.acknowledgedAt}`}
                    {al.escalated && ` · Escalated at ${al.escalatedAt} to ${al.escalatedRecipients}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {al.escalated && <EscalatedBadge />}
                  <span className="px-2 py-0.5 rounded bg-white/80 border border-current font-semibold">
                    {al.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actioned Banner if Approved/Rejected */}
      {submission.dispatcherStatus !== 'PENDING' && (
        <div
          className={`rounded-xl border p-4 text-xs flex flex-wrap items-center justify-between gap-3 ${
            submission.dispatcherStatus === 'APPROVED'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="space-y-1">
            <div className="font-bold text-sm flex items-center gap-2">
              {submission.dispatcherStatus === 'APPROVED' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
              Inspection {submission.dispatcherStatus} by {submission.actionedBy} at {submission.actionedAt}
            </div>
            {submission.dispatcherRemarks && (
              <div>
                <span className="font-semibold">Dispatcher Remarks: </span>
                {submission.dispatcherRemarks}
              </div>
            )}
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded bg-white/70 border border-current/20">
            Screen is read-only after action (except Integration Retry)
          </span>
        </div>
      )}

      {/* Section B: Failed Checks Grouped by Category */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Failed Checklist Points ({submission.failedPoints.length})
            </h2>
            <p className="text-xs text-slate-500">
              On a FAIL inspection, High, Medium and Low failures are reviewed together here. Fluids (12) and Seatbelts (17) are approved as one unit.
            </p>
          </div>
          {isActionable && (
            <div className="text-xs text-slate-500">
              Tick checkboxes for <strong>Approve Selected</strong> (points with integration = None are audit-only).
            </div>
          )}
        </div>

        <div className="divide-y divide-slate-200">
          {groupedFailed.map(([category, items]) => (
            <div key={category} className="p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F2744] bg-slate-100 inline-block px-2.5 py-1 rounded">
                {category}
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const isRoutable = item.route !== 'NONE';
                  const checked = selectedRefs.includes(item.ref);

                  return (
                    <div
                      key={item.ref}
                      className={`rounded-xl border p-4 transition ${
                        checked
                          ? 'border-teal-500 bg-teal-50/30 ring-1 ring-teal-500/30'
                          : item.approved
                          ? 'border-emerald-200 bg-emerald-50/20'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isActionable && (
                          <div className="pt-0.5">
                            <input
                              type="checkbox"
                              disabled={!isRoutable}
                              checked={checked}
                              onChange={() => toggleRef(item.ref)}
                              title={isRoutable ? 'Select for partial approval' : 'No integration route (audit only)'}
                              className="w-4 h-4 rounded border-slate-300 text-teal-600 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                            />
                          </div>
                        )}

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-white">
                                Ref {item.ref}
                              </span>
                              <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <SeverityBadge severity={item.severity} />
                              {item.critical && <CriticalBadge />}
                              <IntegrationChip route={item.route} />
                              {submission.dispatcherStatus === 'APPROVED' && (
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                    item.approved
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {item.approved ? 'Approved' : 'Not Selected'}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Sub-checks for Fluids (12) / Seatbelts (17) */}
                          {item.subChecks && item.subChecks.length > 0 && (
                            <div className="bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2 text-xs">
                              <span className="font-semibold text-amber-900">Failed sub-checks (approved as one unit): </span>
                              <span className="text-amber-800">{item.subChecks.join(' · ')}</span>
                            </div>
                          )}

                          {item.comment && (
                            <div className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                              <span className="font-semibold text-slate-700">Driver comment: </span>
                              {item.comment}
                            </div>
                          )}

                          <PhotoThumbnails
                            photos={item.photos}
                            onPreview={onPreviewPhoto}
                            captionPrefix={`${submission.busId} · Ref ${item.ref}`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Collapsed Passed & N/A Context Accordions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setShowPassed(!showPassed)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <span>Show all passed items ({submission.passCount})</span>
            {showPassed ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {showPassed && (
            <div className="border-t border-slate-100 divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {submission.passedItems.length === 0 ? (
                <div className="p-4 text-xs text-slate-400">All remaining {submission.passCount} checks passed.</div>
              ) : (
                submission.passedItems.map((it) => (
                  <div key={it.ref} className="px-4 py-2 text-xs flex items-center justify-between gap-2">
                    <span className="text-slate-700">
                      <strong className="font-mono">{it.ref}</strong> · {it.title}
                    </span>
                    <span className="text-emerald-700 font-semibold shrink-0">PASS</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setShowNa(!showNa)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <span>Not applicable ({submission.naCount})</span>
            {showNa ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {showNa && (
            <div className="border-t border-slate-100 divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {submission.naItems.length === 0 ? (
                <div className="p-4 text-xs text-slate-400">{submission.naCount} N/A check(s) recorded.</div>
              ) : (
                submission.naItems.map((it) => (
                  <div key={it.ref} className="px-4 py-2 text-xs flex items-center justify-between gap-2">
                    <span className="text-slate-600">
                      <strong className="font-mono">{it.ref}</strong> · {it.title}
                    </span>
                    <span className="text-slate-500 font-semibold shrink-0">N/A</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Integration Result Panel (shown after approval) */}
      {submission.integrationResults.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Integration Result Panel (INT-01 MRO & INT-02 Salesforce)</h2>
            <span className="text-xs text-slate-500">Idempotency keys preserved on Retry (AUD-015)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="modern-table-header text-[11px] uppercase">
                  <th className="py-2.5 px-4">Ref & Check</th>
                  <th className="py-2.5 px-4">Route</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Reference</th>
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submission.integrationResults.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-800 mr-1.5">{row.ref}</span>
                      <span className="text-slate-700">{row.checkTitle}</span>
                      {row.error && <div className="text-[11px] text-red-600 mt-0.5">{row.error}</div>}
                    </td>
                    <td className="py-3 px-4">
                      <IntegrationChip route={row.route} />
                    </td>
                    <td className="py-3 px-4">
                      {row.status === 'Created' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Created
                        </span>
                      ) : row.status === 'Retrying' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                          <Clock className="w-3 h-3" /> Retrying
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{row.referenceNo || '—'}</td>
                    <td className="py-3 px-4 text-slate-500">{row.timestamp}</td>
                    <td className="py-3 px-4 text-right">
                      {row.status === 'Failed' && !readOnly ? (
                        <button
                          type="button"
                          onClick={() => onRetryIntegration(submission.submissionId, row.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" /> Retry
                        </button>
                      ) : (
                        <span className="text-slate-400 font-mono text-[11px]">{row.idempotencyKey}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section C: Sticky Action Panel */}
      {isActionable && (
        <div className="sticky bottom-3 z-20 bg-white/95 backdrop-blur border border-slate-300 rounded-2xl p-4 shadow-xl space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1 min-w-[260px]">
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="font-bold text-slate-800">
                  Dispatcher Remarks <span className="text-slate-400 font-normal">(required on Reject)</span>
                </label>
                <span className="text-slate-400">{remarks.length} / 500</span>
              </div>
              <textarea
                rows={2}
                maxLength={500}
                value={remarks}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  if (rejectError) setRejectError('');
                }}
                placeholder="Add approval notes or mandatory rejection instructions for the driver..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              {rejectError && <p className="text-xs text-red-600 font-medium mt-1">{rejectError}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-5">
              <button
                type="button"
                onClick={() => handleActionClick('REJECT')}
                className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-300 text-xs font-bold transition cursor-pointer"
              >
                Reject (Return to Driver)
              </button>

              {selectedRefs.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleActionClick('APPROVE_SELECTED')}
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  Approve Selected ({selectedRefs.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => handleActionClick('APPROVE_ALL')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                Approve All ({routableCount} routable)
              </button>
            </div>
          </div>
          <div className="text-[11px] text-slate-400">
            Approve & Reject actions are irreversible and logged to the Audit Trail (AUD-004 / AUD-005 / AUD-006). Dismiss is removed in v5.3 (replaced by Follow-up Task closing).
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {confirmModal === 'APPROVE_ALL' && 'Confirm Approve All'}
              {confirmModal === 'APPROVE_SELECTED' && `Confirm Partial Approval (${selectedRefs.length} point(s))`}
              {confirmModal === 'REJECT' && 'Confirm Inspection Rejection'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {confirmModal === 'APPROVE_ALL' &&
                `This will approve all ${routableCount} routable failed point(s) on ${submission.busId} and immediately create MRO Service Requests / Salesforce Cases. This action cannot be undone.`}
              {confirmModal === 'APPROVE_SELECTED' &&
                `This will approve only the ${selectedRefs.length} selected point(s) (${selectedRefs.join(', ')}) and trigger their integrations. Unselected items remain recorded without requests.`}
              {confirmModal === 'REJECT' &&
                `This will reject ${submission.busId}'s inspection, notify the driver and Station Supervisor, and require a fresh re-inspection (BR-08). No integration will be called.`}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className={`px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer ${
                  confirmModal === 'REJECT'
                    ? 'bg-red-600 hover:bg-red-700'
                    : confirmModal === 'APPROVE_SELECTED'
                    ? 'bg-teal-600 hover:bg-teal-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
