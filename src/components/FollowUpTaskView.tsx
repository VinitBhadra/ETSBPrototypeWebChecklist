import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { FollowUpTask } from '../types';
import {
  EscalatedBadge,
  FollowUpStatusBadge,
  IntegrationChip,
  PhaseTag,
  PhotoThumbnails,
  SeverityBadge,
} from './SharedBadges';

interface FollowUpTaskViewProps {
  task: FollowUpTask;
  allTasks: FollowUpTask[];
  onSelectTask: (taskId: string) => void;
  onBack: () => void;
  onAcknowledge: (taskId: string) => void;
  onRaiseRequests: (taskId: string, remarks: string) => void;
  onCloseNoAction: (taskId: string, remarks: string) => void;
  onRetryIntegration: (taskId: string, rowId: string) => void;
  onPreviewPhoto: (src: string, caption: string) => void;
}

export const FollowUpTaskView: React.FC<FollowUpTaskViewProps> = ({
  task,
  allTasks,
  onSelectTask,
  onBack,
  onAcknowledge,
  onRaiseRequests,
  onCloseNoAction,
  onRetryIntegration,
  onPreviewPhoto,
}) => {
  const [remarks, setRemarks] = useState(task.remarks || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmAction, setConfirmAction] = useState<null | 'RAISE' | 'NO_ACTION'>(null);

  const isClosed = task.status.startsWith('Closed');
  const isAcked = task.status === 'Acknowledged';
  const routableCount = task.failedPoints.filter((p) => p.route !== 'NONE').length;

  const groupedFailures = useMemo(() => {
    const map = new Map<string, typeof task.failedPoints>();
    task.failedPoints.forEach((fp) => {
      const list = map.get(fp.category) || [];
      list.push(fp);
      map.set(fp.category, list);
    });
    return Array.from(map.entries());
  }, [task.failedPoints]);

  const handleCloseNoActionClick = () => {
    if (!remarks.trim()) {
      setErrorMsg('Remarks are mandatory when closing a follow-up task with No Action.');
      return;
    }
    setErrorMsg('');
    setConfirmAction('NO_ACTION');
  };

  const handleConfirm = () => {
    if (confirmAction === 'RAISE') {
      onRaiseRequests(task.taskId, remarks.trim());
    } else if (confirmAction === 'NO_ACTION') {
      onCloseNoAction(task.taskId, remarks.trim());
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F2744] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </button>
            <span className="text-slate-300">|</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-DSP-004</span>
            <PhaseTag phase="P1" isNew />
            <span className="text-xs text-slate-500">/dispatcher/follow-up/{task.taskId}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Follow-up Task {task.taskNo} — Medium / Low Failures
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Created for PASS inspection with Medium/Low failures (BR-07). No per-item checkboxes — Coordinator acknowledges and closes with one action for the entire inspection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Switch task:</span>
          <select
            value={task.taskId}
            onChange={(e) => {
              setRemarks('');
              setErrorMsg('');
              onSelectTask(e.target.value);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
          >
            {allTasks.map((t) => (
              <option key={t.taskId} value={t.taskId}>
                {t.taskNo} · {t.busId} ({t.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Escalation Banner (BR-11) */}
      {task.escalated && (
        <div className="rounded-xl bg-rose-50 border border-rose-300 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <div className="font-bold text-sm">
                Escalated to {task.escalatedTo} at {task.escalatedAt} — not acknowledged within 24 hours.
              </div>
              <div className="text-rose-700 mt-0.5">
                Escalation does not remove this task from the Operations Coordinator, who must still acknowledge and close it (BR-11, AUD-020).
              </div>
            </div>
          </div>
          <EscalatedBadge />
        </div>
      )}

      {/* Task Header & Inspection Details */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono font-extrabold text-sm text-indigo-700">{task.taskNo}</span>
            <FollowUpStatusBadge status={task.status} />
            {task.escalated && <EscalatedBadge />}
            <span className="px-2.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-xs">
              INSPECTION RESULT: PASS (Bus Released)
            </span>
          </div>
          <div className="text-xs text-slate-500">
            Created: <strong className="text-slate-800">{task.createdTimeLabel}</strong> · Age:{' '}
            <strong className={task.ageHours >= 24 ? 'text-rose-700' : 'text-slate-800'}>{task.ageHours}h</strong>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
          <div>
            <div className="text-slate-400 font-medium">Bus / Fleet No.</div>
            <div className="font-bold text-slate-900 mt-0.5">{task.busId}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Driver</div>
            <div className="font-bold text-slate-900 mt-0.5">{task.driverName}</div>
            <div className="text-slate-500">{task.driverId}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Station</div>
            <div className="font-bold text-slate-900 mt-0.5">{task.station}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Checklist Record No.</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5">{task.recordNo}</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Odometer</div>
            <div className="font-bold text-slate-900 mt-0.5">{task.odometer.toLocaleString()} km</div>
          </div>
          <div>
            <div className="text-slate-400 font-medium">Acknowledgements</div>
            <div className="font-bold text-slate-900 mt-0.5">
              {task.acknowledgedBy ? `${task.acknowledgedBy} (${task.acknowledgedAt})` : 'Not yet acknowledged'}
            </div>
          </div>
        </div>
      </div>

      {/* Failures List (NO per-item checkboxes — BR-07) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Medium & Low Failures ({task.failedPoints.length})
            </h2>
            <p className="text-xs text-slate-500">
              Listed for consolidated follow-up. No individual item approval checkboxes (Section 9.3 / BR-07).
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {groupedFailures.map(([category, items]) => (
            <div key={category} className="p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F2744] bg-slate-100 inline-block px-2.5 py-1 rounded">
                {category}
              </div>

              {items.map((item) => (
                <div key={item.ref} className="rounded-xl border border-slate-200 p-4 space-y-2 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-white">
                        Ref {item.ref}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SeverityBadge severity={item.severity} />
                      <IntegrationChip route={item.route} />
                    </div>
                  </div>

                  {item.subChecks && item.subChecks.length > 0 && (
                    <div className="bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-900">
                      <span className="font-semibold">Failed sub-checks: </span>
                      {item.subChecks.join(' · ')}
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
                    captionPrefix={`${task.taskNo} · Ref ${item.ref}`}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Action Panel (Acknowledge -> Raise Requests or Close – No Action) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Coordinator Follow-up Actions</h2>
            <p className="text-xs text-slate-500">
              Step 1: Acknowledge the task (stops 24h escalation timer). Step 2: Close with Raise Requests or Close – No Action.
            </p>
          </div>
          {task.status === 'Open' && (
            <button
              type="button"
              onClick={() => onAcknowledge(task.taskId)}
              className="px-5 py-2.5 rounded-xl bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              1. Acknowledge Task (Stops 24h Timer)
            </button>
          )}
          {isAcked && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Acknowledged — Ready to close
            </span>
          )}
          {isClosed && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold">
              Closed by {task.closedBy} at {task.closedAt}
            </span>
          )}
        </div>

        {!isClosed ? (
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-bold text-slate-700">
                  Coordinator Remarks <span className="text-slate-400 font-normal">(mandatory for Close – No Action)</span>
                </label>
                <span className="text-slate-400">{remarks.length} / 500</span>
              </div>
              <textarea
                rows={2}
                maxLength={500}
                value={remarks}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter action notes or justification if closing with no action..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              {errorMsg && <p className="text-xs text-red-600 font-medium mt-1">{errorMsg}</p>}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={!isAcked}
                onClick={handleCloseNoActionClick}
                className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Close – No Action
              </button>
              <button
                type="button"
                disabled={!isAcked}
                onClick={() => setConfirmAction('RAISE')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Raise Requests ({routableCount} routable point{routableCount === 1 ? '' : 's'})
              </button>
            </div>
          </div>
        ) : (
          task.remarks && (
            <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-700">
              <span className="font-semibold text-slate-800">Closing Remarks: </span>
              {task.remarks}
            </div>
          )
        )}
      </div>

      {/* Integration Result Panel (shown after Raise Requests) */}
      {task.integrationResults.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Integration Result Panel</h2>
            <span className="text-xs text-slate-500">Same retry / idempotency rules as SCR-DSP-002</span>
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
                {task.integrationResults.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold mr-1.5">{row.ref}</span>
                      {row.checkTitle}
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
                    <td className="py-3 px-4 font-mono font-bold">{row.referenceNo || '—'}</td>
                    <td className="py-3 px-4 text-slate-500">{row.timestamp}</td>
                    <td className="py-3 px-4 text-right">
                      {row.status === 'Failed' ? (
                        <button
                          type="button"
                          onClick={() => onRetryIntegration(task.taskId, row.id)}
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

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {confirmAction === 'RAISE' ? 'Confirm Raise Requests' : 'Confirm Close – No Action'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {confirmAction === 'RAISE'
                ? `This will create ${routableCount} request(s) via INT-01 / INT-02 for ${task.busId} (points with route None stay audit-only) and close ${task.taskNo}. This action is irreversible.`
                : `This will close ${task.taskNo} without creating any MRO Service Request or Salesforce Case. This action is irreversible.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer ${
                  confirmAction === 'RAISE' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-800 hover:bg-slate-900'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
