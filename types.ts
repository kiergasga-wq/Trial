export enum View {
  DASHBOARD = 'DASHBOARD',
  PERFORMANCE_MATRIX = 'PERFORMANCE_MATRIX',
  ANALYTICS = 'ANALYTICS',
  ADMIN = 'ADMIN',
  ACCOUNT_SETTINGS = 'ACCOUNT_SETTINGS',
  NEW_SUBMISSION = 'NEW_SUBMISSION',
}

export enum UserRole {
  ADMIN = 'Administrator',
  VALIDATOR = 'Validator',
  SUBMISSION = 'Submission Personnel',
}

export enum IndicatorUnit {
    NUMBER = 'Number',
    PERCENTAGE = 'Percentage',
    NO_TARGET = 'No Target',
}

export enum SubmissionStatus {
  PENDING = 'Pending',
  VALIDATED = 'Validated',
  NEEDS_REVISION = 'Needs Revision',
  APPROVED = 'Approved',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  college?: string;
  assignedProgramAreaIds?: string[];
  avatarUrl: string;
}

export interface ProgramArea {
    id: string;
    name: string;
}

export interface Indicator {
    id: string;
    name: string;
    programAreaId: string;
    type: 'Outcome' | 'Output';
    unit: IndicatorUnit;
}

export interface TargetData {
    id: string;
    indicatorId: string;
    year: number;
    annualTarget: number | null;
}

export interface PerformanceData {
    id: string;
    college: string;
    year: number;
    indicatorId: string;
    q1_actual: number | null;
    q2_actual: number | null;
    q3_actual: number | null;
    q4_actual: number | null;
}

export interface FileAttachment {
  id: string;
  name: string;
  url: string;
  size: number; // in bytes
}

export interface Submission {
  id: string;
  indicatorId: string;
  college: string;
  quarter: 1 | 2 | 3 | 4;
  year: number;
  submittedBy: string; // user id
  submittedAt: string; // ISO date string
  status: SubmissionStatus;
  remarks?: string;
  attachments: FileAttachment[];
  value: number;
}