import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Monitor,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { MiddayPromptItem } from '../types';
import { DEMO_PHOTO_MISUSE } from '../data/mockWebData';
import { PhaseTag, PhotoThumbnails } from './SharedBadges';

interface MiddayInspectionPromptProps {
  prompts: MiddayPromptItem[];
  onSubmitMidday: (
    promptId: string,
    payload: {
      outcome: 'No issues found' | 'Issue found' | 'Misuse confirmed';
      linkedEventIds: string[];
      remarks: string;
      photos: string[];
      simulateFailure?: boolean;
    }
  ) => void;
  onRetrySend: (promptId: string) => void;
  onPreviewPhoto: (src: string, caption: string) => void;
}

export const MiddayInspectionPrompt: React.FC<MiddayInspectionPromptProps> = ({
  prompts,
  onSubmitMidday,
  onRetrySend,
  onPreviewPhoto,
}) => {
  const [filter, setFilter] = useState<'Open' | 'Recorded' | 'All'>('Open');
  const [selectedId, setSelectedId] = useState<string>(prompts[0]?.id || '');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'phone'>('desktop');

  const [outcome, setOutcome] = useState<'No issues found' | 'Issue found' | 'Misuse confirmed' | ''>('');
  const [linkedIds, setLinkedIds] = useState<string[]>([]);
  const [remarks, setRemarks] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [simulateFail, setSimulateFail] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredPrompts = prompts
    .filter((p) => (filter === 'All' ? true : p.status === filter))
    .sort((a, b) => b.ageMinutes - a.ageMinutes);

  const selected = prompts.find((p) => p.id === selectedId) || filteredPrompts[0] || prompts[0];

  useEffect(() => {
    if (selected) {
      setOutcome(selected.outcome || '');
      setLinkedIds(selected.linkedEventIds || []);
      setRemarks(selected.remarks || '');
      setPhotos(selected.photos || []);
      setFormError('');
    }
  }, [selected?.id]);

  const toggleLinkedEvent = (id: string) => {
    setLinkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddDemoPhoto = () => {
    if (photos.length >= 3) return;
    setPhotos((prev) => [...prev, DEMO_PHOTO_MISUSE]);
  };

  const handleSubmit = () => {
    if (!selected) return;
    if (!outcome) {
      setFormError('Please select an Inspection Outcome.');
      return;
    }
    if (outcome !== 'No issues found' && !remarks.trim()) {
      setFormError('Remarks are required when outcome is Issue found or Misuse confirmed.');
      return;
    }
    setFormError('');
    onSubmitMidday(selected.id, {
      outcome,
      linkedEventIds: linkedIds,
      remarks: remarks.trim(),
      photos,
      simulateFailure: simulateFail,
    });
  };

  const remarksRequired = outcome !== '' && outcome !== 'No issues found';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SCR-SUP-002</span>
            <PhaseTag phase="P1" isNew />
            <span className="text-xs text-slate-500">/supervisor/midday-inspections</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Station Supervisor — Midday Inspection Prompt (Vehicle Misuse)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Triggered when SmartBUS closes a School-to-Home trip (BR-10). Short Vehicle Misuse inspection (INT-05); does not block drivers or repeat the 44-check checklist.
          </p>
        </div>

        {/* Responsive Preview Toggle */}
        <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white p-1 text-xs shadow-2xs">
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
              viewportMode === 'desktop' ? 'bg-[#0089FF] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Desktop Web
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('phone')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
              viewportMode === 'phone' ? 'bg-[#0089FF] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Phone Browser
          </button>
        </div>
      </div>

      {/* Responsive Container */}
      <div className={viewportMode === 'phone' ? 'max-w-[420px] mx-auto border-4 border-slate-800 rounded-[28px] bg-slate-50 p-3 shadow-2xl' : ''}>
        <div className={`grid gap-5 ${viewportMode === 'phone' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
          {/* Prompt List */}
          <div className={viewportMode === 'phone' ? 'space-y-3' : 'lg:col-span-5 space-y-3'}>
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Closed School-to-Home Trips</h2>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-[11px]">
                  {(['Open', 'Recorded', 'All'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        filter === tab ? 'bg-[#0F2744] text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredPrompts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">No prompts in "{filter}".</div>
                ) : (
                  filteredPrompts.map((p) => {
                    const isSelected = selected?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedId(p.id)}
                        className={`w-full text-left p-3.5 transition cursor-pointer ${
                          isSelected ? 'bg-blue-50/80 border-l-4 border-l-[#0F2744]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#0F2744]">{p.busId}</span>
                          <div className="flex items-center gap-1.5">
                            {p.misuseUnavailable ? (
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-semibold">
                                Misuse API offline
                              </span>
                            ) : p.misuseEvents.length > 0 ? (
                              <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[11px] font-bold">
                                {p.misuseEvents.length} Misuse Event{p.misuseEvents.length > 1 ? 's' : ''}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                                0 Misuse
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                p.status === 'Open'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {p.status}
                            </span>
                          </div>
                        </div>

                        <div className="text-xs text-slate-600 mt-1">{p.routeName}</div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                          <span>Driver: {p.driverName}</span>
                          <span>Closed {p.closedAt} ({p.ageMinutes}m ago)</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Inspection Form */}
          <div className={viewportMode === 'phone' ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
            {selected && (
              <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
                {/* Prompt Banner */}
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">
                      School-to-Home trip closed at {selected.closedAt} — please inspect Bus {selected.busId}.
                    </div>
                    <div className="text-amber-800 mt-0.5">
                      Trip {selected.tripId} · {selected.routeName} · Station: {selected.station}
                    </div>
                  </div>
                </div>

                {/* Vehicle Misuse Events (INT-05) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Vehicle Misuse Events Today (INT-05)
                    </h3>
                    <span className="text-[11px] text-slate-400">Read-only feed</span>
                  </div>

                  {selected.misuseUnavailable ? (
                    <div className="rounded-lg bg-slate-100 border border-slate-300 p-3 text-xs text-slate-700 flex items-center gap-2">
                      <WifiOff className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>
                        <strong>Vehicle Misuse data unavailable</strong> — system could not be reached. You can still complete and save the midday inspection below.
                      </span>
                    </div>
                  ) : selected.misuseEvents.length === 0 ? (
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-500">
                      No misuse events recorded today for {selected.busId}.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selected.misuseEvents.map((ev) => (
                        <div key={ev.id} className="rounded-lg border border-red-200 bg-red-50/50 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-red-800">{ev.type}</span>
                            <span className="font-mono text-[11px] text-red-700">
                              {ev.startTime} – {ev.endTime}
                            </span>
                          </div>
                          <div className="text-slate-700">{ev.details}</div>
                          <div className="text-[11px] text-slate-500">Location: {ev.location}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Form Fields */}
                {selected.status === 'Open' ? (
                  <div className="space-y-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-2">
                        Inspection Outcome <span className="text-red-600">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(['No issues found', 'Issue found', 'Misuse confirmed'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setOutcome(opt);
                              setFormError('');
                            }}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                              outcome === opt
                                ? opt === 'No issues found'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : opt === 'Issue found'
                                  ? 'bg-amber-600 text-white border-amber-600'
                                  : 'bg-red-600 text-white border-red-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {selected.misuseEvents.length > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">
                          Linked Misuse Events (optional multi-select)
                        </label>
                        <div className="space-y-1.5">
                          {selected.misuseEvents.map((ev) => (
                            <label
                              key={ev.id}
                              className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={linkedIds.includes(ev.id)}
                                onChange={() => toggleLinkedEvent(ev.id)}
                                className="rounded border-slate-300 text-[#0F2744]"
                              />
                              <span className="font-semibold text-slate-800">{ev.type}</span>
                              <span className="text-slate-400">({ev.startTime})</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <label className="font-bold text-slate-800">
                          Remarks {remarksRequired && <span className="text-red-600">*</span>}
                        </label>
                        <span className="text-slate-400">{remarks.length} / 500</span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={remarks}
                        onChange={(e) => {
                          setRemarks(e.target.value);
                          setFormError('');
                        }}
                        placeholder="Record observations from midday physical check..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-slate-800">Supporting Photos (up to 3)</label>
                        <button
                          type="button"
                          disabled={photos.length >= 3}
                          onClick={handleAddDemoPhoto}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Attach Photo ({photos.length}/3)
                        </button>
                      </div>
                      {photos.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {photos.map((src, idx) => (
                            <div key={idx} className="relative group">
                              <img
                                src={src}
                                alt="Midday evidence"
                                onClick={() => onPreviewPhoto(src, `${selected.busId} Midday Photo #${idx + 1}`)}
                                className="w-24 h-16 object-cover rounded-lg border border-slate-200 cursor-pointer"
                              />
                              <button
                                type="button"
                                onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {formError && <p className="text-xs font-semibold text-red-600">{formError}</p>}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={simulateFail}
                          onChange={(e) => setSimulateFail(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        Simulate INT-05 send failure (to test Retry)
                      </label>

                      <button
                        type="button"
                        disabled={!outcome || (remarksRequired && !remarks.trim())}
                        onClick={handleSubmit}
                        className="px-5 py-2.5 rounded-xl bg-[#0089FF] hover:bg-[#0073d6] text-white text-xs font-bold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Submit Inspection (INT-05)
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Recorded Summary & Send Status */
                  <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
                      <div>
                        <div className="font-bold text-emerald-900 text-sm">
                          Recorded Outcome: {selected.outcome}
                        </div>
                        <div className="text-emerald-700 mt-0.5">
                          Recorded by {selected.recordedBy} at {selected.recordedAt} (AUD-022)
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {selected.sendStatus === 'Sent' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> INT-05: Sent
                          </span>
                        )}
                        {selected.sendStatus === 'Retrying' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-white font-bold">
                            <Clock className="w-3.5 h-3.5" /> INT-05: Retrying
                          </span>
                        )}
                        {selected.sendStatus === 'Failed' && (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold">
                              <AlertTriangle className="w-3.5 h-3.5" /> INT-05: Failed
                            </span>
                            <button
                              type="button"
                              onClick={() => onRetrySend(selected.id)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#0F2744] text-white font-bold cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" /> Retry Send
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {selected.remarks && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700">
                        <span className="font-semibold">Supervisor Remarks: </span>
                        {selected.remarks}
                      </div>
                    )}

                    <PhotoThumbnails
                      photos={selected.photos}
                      onPreview={onPreviewPhoto}
                      captionPrefix={`${selected.busId} Midday`}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
