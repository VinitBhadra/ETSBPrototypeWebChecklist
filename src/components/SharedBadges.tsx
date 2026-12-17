import React from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import { IntegrationRoute, Severity } from '../types';

export const SeverityBadge: React.FC<{ severity: Severity | null }> = ({ severity }) => {
  if (!severity) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
        See sub-items
      </span>
    );
  }
  const styles: Record<Severity, string> = {
    High: 'bg-red-50 text-red-700 border-red-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${styles[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
};

export const CriticalBadge: React.FC<{ label?: string }> = ({ label = 'CRITICAL' }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-red-600 text-white shadow-xs">
    <ShieldAlert className="w-3 h-3" />
    {label}
  </span>
);

export const EscalatedBadge: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-rose-700 text-white tracking-wide">
    <AlertTriangle className="w-3 h-3" />
    {compact ? 'ESC' : 'ESCALATED'}
  </span>
);

export const BusPlate: React.FC<{ busId: string; subtext?: string }> = ({ busId, subtext }) => (
  <div>
    <span className="license-plate text-xs">{busId}</span>
    {subtext && <div className="text-[11px] font-normal text-slate-400 mt-0.5">{subtext}</div>}
  </div>
);

export const IntegrationChip: React.FC<{ route: IntegrationRoute }> = ({ route }) => {
  if (route === 'MRO_SR') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#0089FF]/10 text-[#0070D2] border border-[#0089FF]/25">
        <Wrench className="w-3 h-3" />
        MRO Service Request
      </span>
    );
  }
  if (route === 'SF_CASE') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
        <ExternalLink className="w-3 h-3" />
        Salesforce Case
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
      None (Audit only)
    </span>
  );
};

export const FollowUpCreatedFlag: React.FC<{
  taskNo: string;
  closed?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}> = ({ taskNo, closed, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={`Follow-up task ${taskNo} created for Medium/Low failures (BR-07)`}
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border transition whitespace-nowrap ${
      onClick ? 'cursor-pointer hover:brightness-95' : ''
    } ${
      closed
        ? 'bg-slate-100 text-slate-700 border-slate-300'
        : 'bg-[#0089FF]/10 text-[#0070D2] border-[#0089FF]/35'
    }`}
  >
    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${closed ? 'bg-slate-500' : 'bg-[#0089FF]'}`} />
    <span>Follow-up Created</span>
    <span className="font-mono opacity-80">({taskNo})</span>
  </button>
);

export const DispatcherStatusBadge: React.FC<{
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'FOLLOW_UP_OPEN' | 'FOLLOW_UP_CLOSED';
}> = ({ status }) => {
  if (status === 'APPROVED') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" />
        APPROVED
      </span>
    );
  }
  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
        <XCircle className="w-3 h-3" />
        REJECTED
      </span>
    );
  }
  if (status === 'FOLLOW_UP_OPEN') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-[#0070D2] border border-sky-200">
        <Clock className="w-3 h-3" />
        FOLLOW-UP OPEN
      </span>
    );
  }
  if (status === 'FOLLOW_UP_CLOSED') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        <CheckCircle2 className="w-3 h-3" />
        FOLLOW-UP CLOSED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" />
      PENDING
    </span>
  );
};

export const FollowUpStatusBadge: React.FC<{
  status: 'Open' | 'Acknowledged' | 'Closed – Requests Raised' | 'Closed – No Action';
}> = ({ status }) => {
  const map = {
    Open: 'bg-amber-50 text-amber-700 border-amber-200',
    Acknowledged: 'bg-blue-50 text-blue-700 border-blue-200',
    'Closed – Requests Raised': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Closed – No Action': 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${map[status]}`}>
      {status}
    </span>
  );
};

export const PhotoThumbnails: React.FC<{
  photos?: string[];
  onPreview: (src: string, caption: string) => void;
  captionPrefix?: string;
}> = ({ photos, onPreview, captionPrefix = 'Inspection photo' }) => {
  if (!photos || photos.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 mt-2">
      {photos.map((src, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onPreview(src, `${captionPrefix} #${idx + 1}`)}
          className="group relative w-20 h-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-900 hover:border-blue-500 transition cursor-pointer"
          title="Click to enlarge"
        >
          <img src={src} alt={`Evidence ${idx + 1}`} className="w-full h-full object-cover" />
          <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 flex items-center justify-center transition">
            <ImageIcon className="w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
          </span>
        </button>
      ))}
    </div>
  );
};

export const PhaseTag: React.FC<{ phase: 'P1' | 'P2'; isNew?: boolean }> = ({ phase, isNew }) => (
  <span className="inline-flex items-center gap-1">
    <span
      className={`px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide ${
        phase === 'P1'
          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          : 'bg-sky-100 text-sky-800 border border-sky-200'
      }`}
    >
      {phase === 'P1' ? 'Phase 1 · MBN' : 'Phase 2 · BIP'}
    </span>
    {isNew && (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
        NEW v5.3
      </span>
    )}
  </span>
);

export function playCriticalBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.18].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now + offset);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.15);
    });
  } catch {
    // Ignore audio context autoplay errors
  }
}

export const CriticalBellCount: React.FC<{ count: number; unacknowledged?: boolean; escalated?: boolean }> = ({
  count,
  unacknowledged,
  escalated,
}) => {
  if (count === 0) return <span className="text-slate-400 text-xs">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
          unacknowledged
            ? 'bg-red-600 text-white animate-critical-pulse'
            : 'bg-amber-100 text-amber-800 border border-amber-300'
        }`}
      >
        <Bell className="w-3 h-3" />
        {count}
      </span>
      {escalated && <EscalatedBadge compact />}
    </span>
  );
};
