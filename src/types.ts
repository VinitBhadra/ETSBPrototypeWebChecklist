export type Language = 'EN' | 'AR' | 'UR';
export type Severity = 'High' | 'Medium' | 'Low';
export type IntegrationRoute = 'MRO_SR' | 'SF_CASE' | 'NONE';

export type WebScreenId =
  | 'SCR-DSP-001'
  | 'SCR-DSP-002'
  | 'SCR-DSP-003'
  | 'SCR-DSP-004'
  | 'SCR-SUP-001'
  | 'SCR-SUP-002'
  | 'SCR-BRN-001'
  | 'SCR-MGT-001'
  | 'RPT-001'
  | 'SCR-ADM-001'
  | 'SCR-ADM-002';

export type UserRole =
  | 'Dispatcher / Operations Coordinator'
  | 'Station Supervisor'
  | 'Branch Manager'
  | 'Management / Executive'
  | 'Administrator';

export interface SubCheckItem {
  ref: string;
  text: Record<Language, string>;
  severity: Severity;
  critical: boolean;
}

export interface ChecklistMasterItem {
  ref: string;
  parentRef: string | null;
  categoryId: number;
  categorySort: number;
  screenSort: number;
  categoryName: Record<Language, string>;
  text: Record<Language, string>;
  isGroupHeader: boolean;
  severity: Severity | null;
  naAllowed: boolean;
  criticalAlert: boolean;
  integrationRoute: IntegrationRoute;
  active: boolean;
  subChecks?: SubCheckItem[];
  clientNote?: string;
}

export interface FailedPointRecord {
  ref: string;
  category: string;
  title: string;
  severity: Severity;
  critical: boolean;
  route: IntegrationRoute;
  subChecks?: string[];
  comment?: string;
  photos?: string[];
  approved?: boolean;
}

export interface PassedOrNaItem {
  ref: string;
  category: string;
  title: string;
  result: 'PASS' | 'NA';
  severity: Severity;
}

export interface IntegrationResultRow {
  id: string;
  ref: string;
  checkTitle: string;
  route: IntegrationRoute;
  status: 'Created' | 'Retrying' | 'Failed';
  referenceNo?: string;
  timestamp: string;
  idempotencyKey: string;
  error?: string;
}

export interface CriticalAlertItem {
  id: string;
  busId: string;
  fleetNo: string;
  driverName: string;
  driverPhone?: string;
  station: string;
  checkRef: string;
  checkTitle: string;
  raisedAt: string;
  elapsedMinutes: number;
  status: 'Awaiting response' | 'Acknowledged' | 'Withdrawn';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  escalated: boolean;
  escalatedAt?: string;
  escalatedRecipients?: string;
  submissionId?: string;
}

export interface InspectionSubmission {
  submissionId: string;
  recordNo: string;
  busId: string;
  fleetNo: string;
  plateNo: string;
  internalNo: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  station: string;
  branch: string;
  submittedAt: string;
  submittedTimeLabel: string;
  minutesAgo: number;
  odometer: number;
  fuelLevel: 'Full' | '3/4' | '1/2' | '1/4' | 'Empty';
  driverRemarks?: string;
  overallResult: 'PASS' | 'FAIL';
  dispatcherStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'FOLLOW_UP_OPEN' | 'FOLLOW_UP_CLOSED';
  followUpTaskId?: string;
  followUpTaskNo?: string;
  partialApproval?: boolean;
  dispatcherRemarks?: string;
  actionedBy?: string;
  actionedAt?: string;
  passCount: number;
  naCount: number;
  failedPoints: FailedPointRecord[];
  passedItems: PassedOrNaItem[];
  naItems: PassedOrNaItem[];
  criticalAlerts: CriticalAlertItem[];
  integrationResults: IntegrationResultRow[];
}

export interface FollowUpTask {
  taskId: string;
  taskNo: string;
  submissionId: string;
  recordNo: string;
  busId: string;
  fleetNo: string;
  driverName: string;
  driverId: string;
  station: string;
  odometer: number;
  createdAt: string;
  createdTimeLabel: string;
  ageHours: number;
  status: 'Open' | 'Acknowledged' | 'Closed – Requests Raised' | 'Closed – No Action';
  escalated: boolean;
  escalatedAt?: string;
  escalatedTo?: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  closedBy?: string;
  closedAt?: string;
  remarks?: string;
  failedPoints: FailedPointRecord[];
  integrationResults: IntegrationResultRow[];
}

export interface MisuseEvent {
  id: string;
  type: string;
  startTime: string;
  endTime: string;
  location: string;
  details: string;
}

export interface MiddayPromptItem {
  id: string;
  busId: string;
  fleetNo: string;
  driverName: string;
  station: string;
  routeName: string;
  tripId: string;
  closedAt: string;
  ageMinutes: number;
  status: 'Open' | 'Recorded';
  misuseEvents: MisuseEvent[];
  misuseUnavailable?: boolean;
  outcome?: 'No issues found' | 'Issue found' | 'Misuse confirmed';
  linkedEventIds?: string[];
  remarks?: string;
  photos?: string[];
  sendStatus?: 'Sent' | 'Retrying' | 'Failed';
  recordedAt?: string;
  recordedBy?: string;
}

export interface StationBusRow {
  busId: string;
  fleetNo: string;
  driverName: string;
  station: string;
  branch: string;
  inspectionStatus: 'NOT SUBMITTED' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
  result: 'PASS' | 'FAIL' | '-';
  failH: number;
  failM: number;
  failL: number;
  criticalCount: number;
  dispatcherStatus: 'Pending' | 'Approved' | 'Rejected' | 'Follow-up Open' | 'Follow-up Closed' | 'N/A';
  submissionId?: string;
  followUpTaskId?: string;
  followUpTaskNo?: string;
}

export interface OpenServiceRequest {
  srId: string;
  busId: string;
  station: string;
  checkRef: string;
  issueSummary: string;
  workshop: 'MECHANICAL' | 'TECHNICAL' | '';
  status: 'Open' | 'In Progress' | 'Resolved';
  ageHours: number;
  createdAt: string;
}

export interface HammerConfigRow {
  busTypeId: string;
  busTypeName: string;
  capacityLabel: string;
  minHammers: number;
  maxHammers: number;
}

export interface ModuleSettings {
  hammerConfigs: HammerConfigRow[];
  criticalAlertDeliveryTargetSec: number;
  lastUpdatedAt: string;
  lastUpdatedBy: string;
  changeHistory: {
    id: string;
    setting: string;
    oldValue: string;
    newValue: string;
    changedBy: string;
    changedAt: string;
  }[];
}

export interface AuditEvent {
  id: string;
  code: string;
  description: string;
  actor: string;
  detail: string;
  timestamp: string;
}

export interface NotificationLog {
  id: string;
  event: string;
  recipient: string;
  channel: string;
  message: string;
  timestamp: string;
}

export interface DailyReportRow {
  busId: string;
  driverName: string;
  station: string;
  branch: string;
  submittedAt: string;
  odometer: number | null;
  fuelLevel: string;
  overallResult: 'PASS' | 'FAIL' | 'NOT_INSPECTED';
  passCount: number;
  failCount: number;
  naCount: number;
  failH: number;
  failM: number;
  failL: number;
  criticalAlerts: number;
  dispatcherStatus: 'APPROVED' | 'PENDING' | 'REJECTED' | 'FOLLOW_UP_OPEN' | 'FOLLOW_UP_CLOSED' | '—';
  followUpTask: string;
  middayInspection: string;
  srNumbers: string;
  caseNumbers: string;
  approvedAt: string;
}
