import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  Bus,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  Search,
  ShieldAlert,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AuditEvent,
  ChecklistMasterItem,
  CriticalAlertItem,
  FollowUpTask,
  InspectionSubmission,
  IntegrationResultRow,
  MiddayPromptItem,
  ModuleSettings,
  NotificationLog,
  StationBusRow,
  WebScreenId,
} from './types';
import { INITIAL_CHECKLIST_MASTER } from './data/checklistMaster';
import {
  INITIAL_AUDIT_EVENTS,
  INITIAL_CRITICAL_ALERTS,
  INITIAL_DAILY_REPORT_ROWS,
  INITIAL_FOLLOWUP_TASKS,
  INITIAL_MIDDAY_PROMPTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPEN_SRS,
  INITIAL_SETTINGS,
  INITIAL_SUBMISSIONS,
  STATION_MONITOR_ROWS,
} from './data/mockWebData';
import { DispatcherDashboard } from './components/DispatcherDashboard';
import { InspectionDetailView } from './components/InspectionDetailView';
import { LiveCriticalAlerts } from './components/LiveCriticalAlerts';
import { FollowUpTaskView } from './components/FollowUpTaskView';
import { MiddayInspectionPrompt } from './components/MiddayInspectionPrompt';
import { StationSupervisorMonitor } from './components/StationSupervisorMonitor';
import { BranchManagerOverview } from './components/BranchManagerOverview';
import { ManagementDashboard } from './components/ManagementDashboard';
import { DailyFleetReport } from './components/DailyFleetReport';
import { AdminMasterData } from './components/AdminMasterData';
import { AdminSettings } from './components/AdminSettings';
import { AuditNotificationsDrawer, PhotoLightbox, WhatsNewModal } from './components/Drawers';

interface NavItem {
  id: WebScreenId;
  label: string;
  phase: 'P1' | 'P2';
  isNew?: boolean;
  icon: React.ReactNode;
  group: 'Dispatcher / Coordinator' | 'Station Supervisor' | 'Branch & Management' | 'Administration (Derived)';
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'SCR-DSP-001',
    label: 'Inspection Queue',
    phase: 'P1',
    isNew: true,
    icon: <LayoutDashboard className="w-4 h-4" />,
    group: 'Dispatcher / Coordinator',
  },
  {
    id: 'SCR-DSP-002',
    label: 'Approval Detail',
    phase: 'P1',
    icon: <ClipboardCheck className="w-4 h-4" />,
    group: 'Dispatcher / Coordinator',
  },
  {
    id: 'SCR-DSP-003',
    label: 'Live Critical Alerts',
    phase: 'P1',
    isNew: true,
    icon: <ShieldAlert className="w-4 h-4" />,
    group: 'Dispatcher / Coordinator',
  },
  {
    id: 'SCR-DSP-004',
    label: 'Follow-up Task (M/L)',
    phase: 'P1',
    isNew: true,
    icon: <ClipboardList className="w-4 h-4" />,
    group: 'Dispatcher / Coordinator',
  },
  {
    id: 'SCR-SUP-002',
    label: 'Midday Prompt',
    phase: 'P1',
    isNew: true,
    icon: <Bus className="w-4 h-4" />,
    group: 'Station Supervisor',
  },
  {
    id: 'SCR-SUP-001',
    label: 'Inspection Monitor',
    phase: 'P2',
    icon: <Activity className="w-4 h-4" />,
    group: 'Station Supervisor',
  },
  {
    id: 'SCR-BRN-001',
    label: 'Branch Overview',
    phase: 'P2',
    icon: <Building2 className="w-4 h-4" />,
    group: 'Branch & Management',
  },
  {
    id: 'SCR-MGT-001',
    label: 'Management Dashboard',
    phase: 'P2',
    isNew: true,
    icon: <BarChart3 className="w-4 h-4" />,
    group: 'Branch & Management',
  },
  {
    id: 'RPT-001',
    label: 'Daily Fleet Report',
    phase: 'P2',
    isNew: true,
    icon: <FileSpreadsheet className="w-4 h-4" />,
    group: 'Branch & Management',
  },
  {
    id: 'SCR-ADM-001',
    label: 'Checklist Master Data',
    phase: 'P1',
    isNew: true,
    icon: <Database className="w-4 h-4" />,
    group: 'Administration (Derived)',
  },
  {
    id: 'SCR-ADM-002',
    label: 'Module Settings',
    phase: 'P1',
    isNew: true,
    icon: <Sliders className="w-4 h-4" />,
    group: 'Administration (Derived)',
  },
];

export function App() {
  const [activeScreen, setActiveScreen] = useState<WebScreenId>('SCR-DSP-001');
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | 'P1' | 'P2'>('ALL');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [quickJump, setQuickJump] = useState('');

  const [submissions, setSubmissions] = useState<InspectionSubmission[]>(INITIAL_SUBMISSIONS);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>(INITIAL_SUBMISSIONS[0].submissionId);
  const [detailReadOnly, setDetailReadOnly] = useState(false);

  const [alerts, setAlerts] = useState<CriticalAlertItem[]>(INITIAL_CRITICAL_ALERTS);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [followUpTasks, setFollowUpTasks] = useState<FollowUpTask[]>(INITIAL_FOLLOWUP_TASKS);
  const [selectedTaskId, setSelectedTaskId] = useState<string>(INITIAL_FOLLOWUP_TASKS[0].taskId);

  const [middayPrompts, setMiddayPrompts] = useState<MiddayPromptItem[]>(INITIAL_MIDDAY_PROMPTS);
  const [stationRows, setStationRows] = useState<StationBusRow[]>(STATION_MONITOR_ROWS);
  const [branchFocusStation, setBranchFocusStation] = useState<string | undefined>(undefined);

  const [checklistMaster, setChecklistMaster] = useState<ChecklistMasterItem[]>(INITIAL_CHECKLIST_MASTER);
  const [moduleSettings, setModuleSettings] = useState<ModuleSettings>(INITIAL_SETTINGS);

  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(INITIAL_AUDIT_EVENTS);
  const [notifications, setNotifications] = useState<NotificationLog[]>(INITIAL_NOTIFICATIONS);

  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; caption: string } | null>(null);

  const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const pushAudit = (code: string, description: string, actor: string, detail: string) => {
    setAuditEvents((prev) => [
      { id: `A-${Date.now()}-${Math.random()}`, code, description, actor, detail, timestamp: nowTime() },
      ...prev,
    ]);
  };

  const pushNotification = (event: string, recipient: string, channel: string, message: string) => {
    setNotifications((prev) => [
      { id: `N-${Date.now()}-${Math.random()}`, event, recipient, channel, message, timestamp: nowTime() },
      ...prev,
    ]);
  };

  const pendingCount = submissions.filter((s) => s.dispatcherStatus === 'PENDING').length;
  const unackAlertCount = alerts.filter((a) => a.status === 'Awaiting response').length;
  const openFollowUpCount = followUpTasks.filter((t) => t.status === 'Open' || t.status === 'Acknowledged').length;
  const openMiddayCount = middayPrompts.filter((m) => m.status === 'Open').length;

  useEffect(() => {
    document.title =
      pendingCount > 0
        ? `(${pendingCount} Pending) ET Smart Bus Web Portal — FRS v5.3`
        : 'ET Smart Bus Web Portal — FRS v5.3';
  }, [pendingCount]);

  // Helper to create integration rows
  const buildIntegrationRows = (
    prefix: string,
    points: { ref: string; title: string; route: 'MRO_SR' | 'SF_CASE' | 'NONE' }[],
    ts: string
  ): IntegrationResultRow[] => {
    return points
      .filter((p) => p.route !== 'NONE')
      .map((p, idx) => {
        const refNo =
          p.route === 'MRO_SR'
            ? `SR-${4830 + Math.floor(Math.random() * 90) + idx}`
            : `CS-${10245 + Math.floor(Math.random() * 90) + idx}`;
        return {
          id: `INT-${Date.now()}-${idx}`,
          ref: p.ref,
          checkTitle: p.title,
          route: p.route,
          status: 'Created',
          referenceNo: refNo,
          timestamp: ts,
          idempotencyKey: `${prefix}-REF-${p.ref}`,
        };
      });
  };

  // SCR-DSP-002 Handlers
  const handleApproveAll = (submissionId: string, remarks: string) => {
    const ts = nowTime();
    const target = submissions.find((s) => s.submissionId === submissionId);
    if (!target) return;

    const results = buildIntegrationRows(submissionId, target.failedPoints, ts);
    setSubmissions((prev) =>
      prev.map((s) =>
        s.submissionId === submissionId
          ? {
              ...s,
              dispatcherStatus: 'APPROVED',
              partialApproval: false,
              dispatcherRemarks: remarks || undefined,
              actionedBy: 'Khalid Al-Hashimi',
              actionedAt: ts,
              failedPoints: s.failedPoints.map((fp) => ({ ...fp, approved: fp.route !== 'NONE' })),
              integrationResults: results,
            }
          : s
      )
    );
    setStationRows((prev) =>
      prev.map((r) =>
        r.submissionId === submissionId
          ? { ...r, inspectionStatus: 'APPROVED', dispatcherStatus: 'Approved' }
          : r
      )
    );
    pushAudit('AUD-004', 'Dispatcher Approved', 'Khalid Al-Hashimi', `${target.busId} (${target.recordNo}) approved all routable items.`);
    results.forEach((res) => {
      pushAudit(
        res.route === 'MRO_SR' ? 'AUD-007' : 'AUD-009',
        res.route === 'MRO_SR' ? 'Service Request Created (MRO)' : 'BRU Case Created',
        'System (INT-01/02)',
        `${target.recordNo} Ref ${res.ref} → ${res.referenceNo}`
      );
    });
    pushNotification(
      'Dispatcher approved',
      'Workshop / CRM team',
      'Push + Email (INT-04)',
      `New request(s) created for ${target.busId} (${results.map((r) => r.referenceNo).join(', ')}).`
    );
  };

  const handleApproveSelected = (submissionId: string, selectedRefs: string[], remarks: string) => {
    const ts = nowTime();
    const target = submissions.find((s) => s.submissionId === submissionId);
    if (!target) return;

    const chosenPoints = target.failedPoints.filter((fp) => selectedRefs.includes(fp.ref));
    const results = buildIntegrationRows(submissionId, chosenPoints, ts);

    setSubmissions((prev) =>
      prev.map((s) =>
        s.submissionId === submissionId
          ? {
              ...s,
              dispatcherStatus: 'APPROVED',
              partialApproval: true,
              dispatcherRemarks: remarks || undefined,
              actionedBy: 'Khalid Al-Hashimi',
              actionedAt: ts,
              failedPoints: s.failedPoints.map((fp) => ({ ...fp, approved: selectedRefs.includes(fp.ref) })),
              integrationResults: results,
            }
          : s
      )
    );
    setStationRows((prev) =>
      prev.map((r) =>
        r.submissionId === submissionId
          ? { ...r, inspectionStatus: 'APPROVED', dispatcherStatus: 'Approved' }
          : r
      )
    );
    pushAudit(
      'AUD-006',
      'Partial Approval',
      'Khalid Al-Hashimi',
      `${target.busId} approved refs [${selectedRefs.join(', ')}]; unapproved kept on record.`
    );
    pushNotification(
      'Dispatcher approved (partial)',
      'Workshop / CRM team',
      'Push + Email',
      `Requests created for ${target.busId}: ${results.map((r) => r.referenceNo).join(', ')}.`
    );
  };

  const handleRejectSubmission = (submissionId: string, remarks: string) => {
    const ts = nowTime();
    const target = submissions.find((s) => s.submissionId === submissionId);
    if (!target) return;

    setSubmissions((prev) =>
      prev.map((s) =>
        s.submissionId === submissionId
          ? {
              ...s,
              dispatcherStatus: 'REJECTED',
              dispatcherRemarks: remarks,
              actionedBy: 'Khalid Al-Hashimi',
              actionedAt: ts,
            }
          : s
      )
    );
    setStationRows((prev) =>
      prev.map((r) =>
        r.submissionId === submissionId
          ? { ...r, inspectionStatus: 'REJECTED', dispatcherStatus: 'Rejected' }
          : r
      )
    );
    pushAudit('AUD-005', 'Dispatcher Rejected', 'Khalid Al-Hashimi', `${target.busId} rejected: "${remarks}". No integration called.`);
    pushNotification(
      'Dispatcher rejected',
      `${target.driverName} + Station Supervisor (${target.station})`,
      'Push (INT-04)',
      `Inspection for ${target.busId} rejected. Reason: ${remarks}`
    );
  };

  const handleRetrySubmissionIntegration = (submissionId: string, rowId: string) => {
    const ts = nowTime();
    setSubmissions((prev) =>
      prev.map((s) =>
        s.submissionId === submissionId
          ? {
              ...s,
              integrationResults: s.integrationResults.map((r) =>
                r.id === rowId
                  ? {
                      ...r,
                      status: 'Created',
                      referenceNo: r.route === 'MRO_SR' ? 'SR-4839' : 'CS-10251',
                      error: undefined,
                      timestamp: ts,
                    }
                  : r
              ),
            }
          : s
      )
    );
    pushAudit('AUD-015', 'Integration Retry / Failure', 'Khalid Al-Hashimi', `Manual retry succeeded on ${submissionId} with preserved idempotency key.`);
  };

  // SCR-DSP-003 Handlers
  const handleAcknowledgeAlert = (alertId: string) => {
    const ts = nowTime();
    const target = alerts.find((a) => a.id === alertId);
    if (!target) return;

    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, status: 'Acknowledged', acknowledgedBy: 'Khalid Al-Hashimi', acknowledgedAt: ts }
          : a
      )
    );
    setSubmissions((prev) =>
      prev.map((s) => ({
        ...s,
        criticalAlerts: s.criticalAlerts.map((a) =>
          a.id === alertId ? { ...a, status: 'Acknowledged', acknowledgedBy: 'Khalid Al-Hashimi', acknowledgedAt: ts } : a
        ),
      }))
    );
    pushAudit('AUD-012', 'Critical Alert Acknowledged', 'Khalid Al-Hashimi', `${alertId} (${target.busId}, Check ${target.checkRef}) acknowledged. Escalation timer stopped.`);
  };

  const handleSimulateNewAlert = () => {
    const ts = nowTime();
    const newAlert: CriticalAlertItem = {
      id: `ALT-${Math.floor(9100 + Math.random() * 800)}`,
      busId: 'ET-BUS-0714',
      fleetNo: '0714',
      driverName: 'Omar Al-Suwaidi',
      driverPhone: '+971 50 714 2200',
      station: 'Al Quoz',
      checkRef: '9',
      checkTitle: 'Ensure emergency doors close securely and the stop sign arm functions.',
      raisedAt: ts,
      elapsedMinutes: 0,
      status: 'Awaiting response',
      escalated: false,
      submissionId: undefined,
    };
    setAlerts((prev) => [newAlert, ...prev]);
    pushAudit('AUD-011', 'Critical Alert Raised', 'System', `${newAlert.id} raised on ${newAlert.busId} (Check 9).`);
    pushNotification('Critical check failed', 'Dispatcher', 'Push + Sound (SCR-DSP-003)', `CRITICAL — Check 9 on Bus ${newAlert.busId}. Driver ${newAlert.driverName}, ${newAlert.station}.`);
  };

  const handleSimulateEscalation = (alertId: string) => {
    const ts = nowTime();
    const target = alerts.find((a) => a.id === alertId);
    if (!target) return;
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              elapsedMinutes: Math.max(a.elapsedMinutes, 31),
              escalated: true,
              escalatedAt: ts,
              escalatedRecipients: `Station Supervisor & Branch Manager (${a.station})`,
            }
          : a
      )
    );
    pushAudit('AUD-020', 'Escalation Raised', 'System (BR-11)', `Critical Alert ${alertId} (${target.busId}) not acknowledged in 30 min.`);
    pushNotification('Critical alert not acknowledged within 30 minutes', `Station Supervisor + Branch Manager (${target.station})`, 'Push + Email (INT-04)', `ESCALATED — Critical alert ${target.checkRef} on Bus ${target.busId} not acknowledged for 30 min.`);
  };

  // SCR-DSP-004 Handlers
  const handleAcknowledgeFollowUp = (taskId: string) => {
    const ts = nowTime();
    const task = followUpTasks.find((t) => t.taskId === taskId);
    if (!task) return;

    setFollowUpTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? { ...t, status: 'Acknowledged', acknowledgedBy: 'Khalid Al-Hashimi', acknowledgedAt: ts }
          : t
      )
    );
    pushAudit('AUD-018', 'Follow-up Task Acknowledged', 'Khalid Al-Hashimi', `${task.taskNo} (${task.busId}) acknowledged. 24h timer stopped.`);
  };

  const handleRaiseFollowUpRequests = (taskId: string, remarks: string) => {
    const ts = nowTime();
    const task = followUpTasks.find((t) => t.taskId === taskId);
    if (!task) return;

    const results = buildIntegrationRows(task.taskNo, task.failedPoints, ts);
    setFollowUpTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? {
              ...t,
              status: 'Closed – Requests Raised',
              closedBy: 'Khalid Al-Hashimi',
              closedAt: ts,
              remarks: remarks || undefined,
              integrationResults: results,
            }
          : t
      )
    );
    setStationRows((prev) =>
      prev.map((r) => (r.followUpTaskId === taskId ? { ...r, dispatcherStatus: 'Follow-up Closed' } : r))
    );
    setSubmissions((prev) =>
      prev.map((s) => (s.followUpTaskId === taskId ? { ...s, dispatcherStatus: 'FOLLOW_UP_CLOSED' } : s))
    );
    pushAudit('AUD-019', 'Follow-up Task Closed', 'Khalid Al-Hashimi', `${task.taskNo} closed with outcome: Requests Raised (${results.map((r) => r.referenceNo).join(', ')}).`);
    pushNotification('Follow-up task closed with Raise Requests', 'Workshop / CRM team', 'Push + Email', `New request(s) from ${task.taskNo} for ${task.busId}.`);
  };

  const handleCloseFollowUpNoAction = (taskId: string, remarks: string) => {
    const ts = nowTime();
    const task = followUpTasks.find((t) => t.taskId === taskId);
    if (!task) return;

    setFollowUpTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? {
              ...t,
              status: 'Closed – No Action',
              closedBy: 'Khalid Al-Hashimi',
              closedAt: ts,
              remarks,
            }
          : t
      )
    );
    setStationRows((prev) =>
      prev.map((r) => (r.followUpTaskId === taskId ? { ...r, dispatcherStatus: 'Follow-up Closed' } : r))
    );
    setSubmissions((prev) =>
      prev.map((s) => (s.followUpTaskId === taskId ? { ...s, dispatcherStatus: 'FOLLOW_UP_CLOSED' } : s))
    );
    pushAudit('AUD-019', 'Follow-up Task Closed', 'Khalid Al-Hashimi', `${task.taskNo} closed with outcome: No Action. Remarks: "${remarks}".`);
  };

  const handleRetryFollowUpIntegration = (taskId: string, rowId: string) => {
    const ts = nowTime();
    setFollowUpTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? {
              ...t,
              integrationResults: t.integrationResults.map((r) =>
                r.id === rowId ? { ...r, status: 'Created', referenceNo: 'SR-4842', error: undefined, timestamp: ts } : r
              ),
            }
          : t
      )
    );
    pushAudit('AUD-015', 'Integration Retry / Failure', 'Khalid Al-Hashimi', `Manual retry succeeded on follow-up task ${taskId}.`);
  };

  // SCR-SUP-002 Handlers
  const handleSubmitMidday = (
    promptId: string,
    payload: {
      outcome: 'No issues found' | 'Issue found' | 'Misuse confirmed';
      linkedEventIds: string[];
      remarks: string;
      photos: string[];
      simulateFailure?: boolean;
    }
  ) => {
    const ts = nowTime();
    const target = middayPrompts.find((m) => m.id === promptId);
    if (!target) return;

    const sendStatus = payload.simulateFailure ? 'Failed' : 'Sent';
    setMiddayPrompts((prev) =>
      prev.map((m) =>
        m.id === promptId
          ? {
              ...m,
              status: 'Recorded',
              outcome: payload.outcome,
              linkedEventIds: payload.linkedEventIds,
              remarks: payload.remarks,
              photos: payload.photos,
              sendStatus,
              recordedAt: ts,
              recordedBy: 'Tariq Al-Mansoori (Station Supervisor)',
            }
          : m
      )
    );
    pushAudit(
      'AUD-022',
      'Midday Inspection Recorded',
      'Tariq Al-Mansoori',
      `${target.busId} midday outcome: ${payload.outcome} · INT-05 result: ${sendStatus}.`
    );
  };

  const handleRetryMiddaySend = (promptId: string) => {
    setMiddayPrompts((prev) =>
      prev.map((m) => (m.id === promptId ? { ...m, sendStatus: 'Sent' } : m))
    );
    pushAudit('AUD-022', 'Midday Inspection INT-05 Retry', 'Tariq Al-Mansoori', `INT-05 send retried and succeeded for ${promptId}.`);
  };

  // SCR-ADM-001 Handlers
  const handleSaveMasterCheck = (item: ChecklistMasterItem, isNew: boolean) => {
    setChecklistMaster((prev) =>
      isNew ? [...prev, item] : prev.map((existing) => (existing.ref === item.ref ? item : existing))
    );
  };

  const handleToggleMasterActive = (ref: string) => {
    setChecklistMaster((prev) =>
      prev.map((item) => (item.ref === ref ? { ...item, active: !item.active } : item))
    );
  };

  const activeSubmission = submissions.find((s) => s.submissionId === selectedSubmissionId) || submissions[0];
  const activeTask = followUpTasks.find((t) => t.taskId === selectedTaskId) || followUpTasks[0];

  const visibleNavItems = NAV_ITEMS.filter((item) => (phaseFilter === 'ALL' ? true : item.phase === phaseFilter));
  const groups = Array.from(new Set(visibleNavItems.map((i) => i.group)));

  const navigateTo = (id: WebScreenId) => {
    setActiveScreen(id);
    if (id === 'SCR-DSP-002') setDetailReadOnly(false);
    setSidebarOpen(false);
  };

  const quickMatches = quickJump.trim().length >= 2
    ? NAV_ITEMS.filter(
        (n) =>
          n.label.toLowerCase().includes(quickJump.toLowerCase()) ||
          n.id.toLowerCase().includes(quickJump.toLowerCase())
      )
    : [];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070D1E] text-slate-900">
      {/* Trakzee Dark Left Sidebar (#070D1E) */}
      <aside
        className={`${
          sidebarOpen ? 'fixed inset-y-0 left-0 z-40' : 'hidden'
        } lg:flex shrink-0 flex-col bg-[#070D1E] border-r border-white/5 select-none pt-2.5 pb-2 px-2.5 transition-[width] duration-300 ease-in-out no-print ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[224px]'
        }`}
      >
        {/* Brand Header: Circular white uffizio pill + Trakzee · ET + Collapse Toggle */}
        <div className="flex items-center justify-between mb-3 h-10 px-1.5">
          <div className="flex items-center min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('SCR-DSP-001')}
              aria-label="Home"
              className="flex h-8.5 w-8.5 items-center justify-center rounded-full bg-white shadow-md shadow-black/25 hover:scale-105 transition-all duration-200 shrink-0 cursor-pointer"
            >
              <span className="text-[10.5px] font-black italic tracking-tighter text-slate-900 lowercase font-serif select-none">
                uffizio
              </span>
            </button>
            {!sidebarCollapsed && (
              <div className="ml-2.5 min-w-0">
                <div className="font-bold text-sm tracking-tight text-white truncate leading-tight">
                  Trakzee <span className="text-[#0089FF]">· ET</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate">Smart Bus Checklist</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden h-7 w-7 flex items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Phase Filter Segmented Control in Dark Chrome */}
        {!sidebarCollapsed && (
          <div className="mb-3 px-1">
            <div className="grid grid-cols-3 gap-1 bg-white/5 border border-white/10 p-1 rounded-xl text-[10.5px]">
              {([
                { id: 'ALL', label: 'All (11)' },
                { id: 'P1', label: 'P1 (7)' },
                { id: 'P2', label: 'P2 (4)' },
              ] as const).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPhaseFilter(p.id)}
                  className={`py-1 rounded-lg font-bold transition cursor-pointer ${
                    phaseFilter === p.id
                      ? 'bg-[#0089FF] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-3.5 overflow-y-auto pr-0.5">
          {groups.map((grp) => (
            <div key={grp} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {grp}
                </div>
              )}
              {visibleNavItems
                .filter((i) => i.group === grp)
                .map((item) => {
                  const isActive = activeScreen === item.id;
                  const badge =
                    item.id === 'SCR-DSP-001' && pendingCount > 0
                      ? pendingCount
                      : item.id === 'SCR-DSP-003' && unackAlertCount > 0
                      ? unackAlertCount
                      : item.id === 'SCR-DSP-004' && openFollowUpCount > 0
                      ? openFollowUpCount
                      : item.id === 'SCR-SUP-002' && openMiddayCount > 0
                      ? openMiddayCount
                      : 0;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={sidebarCollapsed ? `${item.label} (${item.id})` : undefined}
                      onClick={() => navigateTo(item.id)}
                      className={`group w-full flex items-center rounded-xl transition-all duration-200 cursor-pointer select-none ${
                        sidebarCollapsed ? 'justify-center h-10 px-0 relative' : 'justify-between px-2.5 py-2'
                      } ${
                        isActive
                          ? 'bg-[#0089FF] text-white shadow-lg shadow-[#0089FF]/35 font-semibold'
                          : 'text-slate-400 hover:bg-white/10 hover:text-white font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`shrink-0 transition-transform duration-200 ${
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-white group-hover:scale-105'
                          }`}
                        >
                          {item.icon}
                        </span>
                        {!sidebarCollapsed && (
                          <div className="min-w-0 text-left">
                            <div className={`truncate text-xs leading-tight ${isActive ? 'text-white font-semibold' : 'text-slate-300 group-hover:text-white'}`}>
                              {item.label}
                            </div>
                            <div className={`text-[10px] font-mono flex items-center gap-1.5 mt-0.5 ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                              <span>{item.id}</span>
                              {item.isNew && (
                                <span
                                  className={`px-1 rounded text-[9px] font-bold ${
                                    isActive ? 'bg-white/25 text-white' : 'bg-[#0089FF]/20 text-[#5bb4ff]'
                                  }`}
                                >
                                  v5.3
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      {badge > 0 && !sidebarCollapsed && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                            item.id === 'SCR-DSP-003'
                              ? 'bg-rose-600 text-white'
                              : isActive
                              ? 'bg-white text-[#0089FF]'
                              : 'bg-white/15 text-slate-200'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                      {badge > 0 && sidebarCollapsed && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
                      )}
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>

        {/* Footer Version Pill */}
        {!sidebarCollapsed && (
          <div className="mt-2 pt-2 border-t border-white/10 px-2 text-[10px] text-slate-500 flex items-center justify-between">
            <span>ET-SBA-FRS-002</span>
            <span className="text-[#0089FF] font-semibold">v5.3 Web</span>
          </div>
        )}
      </aside>

      {/* Right Column: TopBar + Rounded-TL Workspace */}
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden bg-[#070D1E]">
        {/* Trakzee TopBar (h-[48px]) */}
        <header className="flex h-[48px] shrink-0 items-center gap-3 bg-[#070D1E] px-3.5 text-white no-print">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 rounded-md hover:bg-white/10 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Trakzee Global Quick Search */}
          <div className="relative hidden max-w-xs flex-1 sm:block">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Search screens"
              value={quickJump}
              onChange={(e) => setQuickJump(e.target.value)}
              placeholder="Jump to screen (e.g. SCR-DSP-004, Midday)..."
              className="h-[30px] w-full rounded-md border border-white/15 bg-white/10 pl-8 pr-2.5 text-xs text-white placeholder:text-slate-400 hover:border-white/30 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#0089FF]/60 focus:border-[#0089FF] transition-all"
            />
            {quickMatches.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl bg-white border border-slate-200 shadow-xl py-1 text-xs text-slate-800">
                {quickMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      navigateTo(m.id);
                      setQuickJump('');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-semibold">{m.label}</span>
                    <span className="font-mono text-[11px] text-[#0089FF] font-bold">{m.id}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            {/* v5.3 Guide CTA */}
            <button
              type="button"
              onClick={() => setWhatsNewOpen(true)}
              className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-md bg-[#0089FF]/20 hover:bg-[#0089FF]/30 border border-[#0089FF]/40 text-[#7cc4ff] text-xs font-semibold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              v5.3 Guide
            </button>

            <div className="h-4.5 w-px bg-white/20" />

            {/* Live Critical Alerts Pill */}
            {unackAlertCount > 0 && (
              <button
                type="button"
                onClick={() => navigateTo('SCR-DSP-003')}
                className="inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold animate-critical-pulse cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {unackAlertCount} Critical
              </button>
            )}

            {/* Notifications & Audit Bell */}
            <button
              type="button"
              onClick={() => setAuditDrawerOpen(true)}
              title="Audit Trail & Notifications (INT-04)"
              className="relative rounded-md p-1.5 text-slate-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 rounded-full bg-[#0089FF] px-1 text-[8.5px] font-bold text-white leading-tight">
                {auditEvents.length}
              </span>
            </button>

            <div className="h-4.5 w-px bg-white/20" />

            {/* User Profile Pill */}
            <div className="flex items-center gap-2 pl-0.5">
              <div className="h-7 w-7 rounded-full bg-[#0089FF] text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                KA
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-semibold text-white">Khalid Al-Hashimi</div>
                <div className="text-[10px] text-slate-400">ET Ops Coordinator</div>
              </div>
            </div>
          </div>
        </header>

        {/* Trakzee Rounded-Top-Left Workspace Surface (#F1F5F9) */}
        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-tl-xl bg-[#F1F5F9]">
          <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6">
            <div className="max-w-[1440px] mx-auto w-full">
          {activeScreen === 'SCR-DSP-001' && (
            <DispatcherDashboard
              submissions={submissions}
              alerts={alerts}
              followUpTasks={followUpTasks}
              onOpenInspection={(id) => {
                setSelectedSubmissionId(id);
                setDetailReadOnly(false);
                setActiveScreen('SCR-DSP-002');
              }}
              onOpenAlerts={() => setActiveScreen('SCR-DSP-003')}
              onOpenFollowUp={(taskId) => {
                setSelectedTaskId(taskId);
                setActiveScreen('SCR-DSP-004');
              }}
            />
          )}

          {activeScreen === 'SCR-DSP-002' && (
            <InspectionDetailView
              submission={activeSubmission}
              allSubmissions={submissions}
              readOnly={detailReadOnly}
              onSelectSubmission={(id) => setSelectedSubmissionId(id)}
              onBack={() => setActiveScreen(detailReadOnly ? 'SCR-SUP-001' : 'SCR-DSP-001')}
              onApproveAll={handleApproveAll}
              onApproveSelected={handleApproveSelected}
              onReject={handleRejectSubmission}
              onRetryIntegration={handleRetrySubmissionIntegration}
              onPreviewPhoto={(src, caption) => setLightboxPhoto({ src, caption })}
            />
          )}

          {activeScreen === 'SCR-DSP-003' && (
            <LiveCriticalAlerts
              alerts={alerts}
              submissions={submissions}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled(!soundEnabled)}
              onAcknowledgeAlert={handleAcknowledgeAlert}
              onOpenInspection={(id) => {
                setSelectedSubmissionId(id);
                setDetailReadOnly(false);
                setActiveScreen('SCR-DSP-002');
              }}
              onSimulateNewAlert={handleSimulateNewAlert}
              onSimulateEscalation={handleSimulateEscalation}
            />
          )}

          {activeScreen === 'SCR-DSP-004' && (
            <FollowUpTaskView
              task={activeTask}
              allTasks={followUpTasks}
              onSelectTask={(id) => setSelectedTaskId(id)}
              onBack={() => setActiveScreen('SCR-DSP-001')}
              onAcknowledge={handleAcknowledgeFollowUp}
              onRaiseRequests={handleRaiseFollowUpRequests}
              onCloseNoAction={handleCloseFollowUpNoAction}
              onRetryIntegration={handleRetryFollowUpIntegration}
              onPreviewPhoto={(src, caption) => setLightboxPhoto({ src, caption })}
            />
          )}

          {activeScreen === 'SCR-SUP-002' && (
            <MiddayInspectionPrompt
              prompts={middayPrompts}
              onSubmitMidday={handleSubmitMidday}
              onRetrySend={handleRetryMiddaySend}
              onPreviewPhoto={(src, caption) => setLightboxPhoto({ src, caption })}
            />
          )}

          {activeScreen === 'SCR-SUP-001' && (
            <StationSupervisorMonitor
              rows={stationRows}
              middayPrompts={middayPrompts}
              alerts={alerts}
              followUpTasks={followUpTasks}
              onOpenMiddayPrompts={() => setActiveScreen('SCR-SUP-002')}
              onOpenReadOnlySubmission={(id) => {
                setSelectedSubmissionId(id);
                setDetailReadOnly(true);
                setActiveScreen('SCR-DSP-002');
              }}
              onOpenFollowUp={(taskId) => {
                setSelectedTaskId(taskId);
                setActiveScreen('SCR-DSP-004');
              }}
            />
          )}

          {activeScreen === 'SCR-BRN-001' && (
            <BranchManagerOverview
              stationRows={stationRows}
              openSRs={INITIAL_OPEN_SRS}
              alerts={alerts}
              followUpTasks={followUpTasks}
              initialStation={branchFocusStation}
              onOpenReadOnlySubmission={(id) => {
                setSelectedSubmissionId(id);
                setDetailReadOnly(true);
                setActiveScreen('SCR-DSP-002');
              }}
              onOpenFollowUp={(taskId) => {
                setSelectedTaskId(taskId);
                setActiveScreen('SCR-DSP-004');
              }}
            />
          )}

          {activeScreen === 'SCR-MGT-001' && (
            <ManagementDashboard
              submissions={submissions}
              alerts={alerts}
              followUpTasks={followUpTasks}
              openSRs={INITIAL_OPEN_SRS}
              onDrillToDispatcher={() => setActiveScreen('SCR-DSP-001')}
              onDrillToStation={(station) => {
                setBranchFocusStation(station);
                setActiveScreen('SCR-BRN-001');
              }}
            />
          )}

          {activeScreen === 'RPT-001' && <DailyFleetReport rows={INITIAL_DAILY_REPORT_ROWS} />}

          {activeScreen === 'SCR-ADM-001' && (
            <AdminMasterData
              items={checklistMaster}
              onSaveItem={handleSaveMasterCheck}
              onToggleActive={handleToggleMasterActive}
            />
          )}

          {activeScreen === 'SCR-ADM-002' && (
            <AdminSettings settings={moduleSettings} onSaveSettings={setModuleSettings} />
          )}
            </div>
          </main>
        </div>
      </div>

      {/* Modals & Drawers */}
      <PhotoLightbox photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
      <AuditNotificationsDrawer
        open={auditDrawerOpen}
        onClose={() => setAuditDrawerOpen(false)}
        auditEvents={auditEvents}
        notifications={notifications}
      />
      <WhatsNewModal
        open={whatsNewOpen}
        onClose={() => setWhatsNewOpen(false)}
        onJump={(id) => navigateTo(id)}
      />
    </div>
  );
}

export default App;
