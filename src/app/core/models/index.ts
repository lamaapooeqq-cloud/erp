export type DepartmentType = 'dev1' | 'dev2' | 'infra' | 'project' | 'security';

export type Role =
  | 'Дарга'
  | 'Шинжээч'
  | 'Ахлах хөгжүүлэгч'
  | 'Хөгжүүлэгч'
  | 'Тестер'
  | 'Системийн админ'
  | 'Сүлжээний админ'
  | 'Дата аналист'
  | 'Мониторинг инженер'
  | 'Өгөгдлийн сангийн админ'
  | 'Төслийн менежер'
  | 'Хуульч'
  | 'Нягтлан'
  | 'МАБ'
  | 'КАБ'
  | 'Эрсдэл нийцлийн менежер';

export type TaskStatus = 'new' | 'in_progress' | 'review' | 'done' | 'blocked' | 'returned';
export type JobCategory = 'development' | 'legal' | 'infrastructure' | 'security' | 'project' | 'accounting';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type ServiceRequestType = 'db_change' | 'server' | 'network' | 'access' | 'monitoring' | 'other';
export type ServiceRequestStatus = 'pending' | 'in_progress' | 'done' | 'rejected';

export interface Department {
  id: DepartmentType;
  name: string;
  shortName: string;
  color: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  gender: 'm' | 'f';
  departmentId: DepartmentType;
  role: Role;
}

export interface GovernmentSystem {
  id: number;
  code: string;
  name: string;
  owner: string;
  departmentId: DepartmentType;
}

export interface WorkflowStep {
  stepId: string;
  role: Role;
  assigneeId: string;
  status: 'pending' | 'in_progress' | 'done' | 'returned' | 'skipped';
  startedAt?: Date;
  completedAt?: Date;
  allocatedHours: number;
  spentHours?: number;
  comment?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  systemId: number;
  departmentId: DepartmentType;
  jobCategory: JobCategory;
  createdBy: string;
  createdAt: Date;
  dueDate: Date;
  status: TaskStatus;
  priority: Priority;
  workflow: WorkflowStep[];
  currentStepIndex: number;
  tags: string[];
  attachments: TaskAttachment[];
}

export type AttachmentType = 'image' | 'figma' | 'pdf' | 'doc' | 'excel' | 'link';

export interface TaskAttachment {
  id: string;
  name: string;
  type: AttachmentType;
  url: string;
  size?: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  text: string;
  createdAt: Date;
}

// ── Time Tracking ──────────────────────────────────────────────────────────
export interface TimeEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  employeeId: string;
  date: Date;
  hours: number;
  description: string;
}

// ── Leave & Absence ────────────────────────────────────────────────────────
export type LeaveType = 'annual' | 'sick' | 'unpaid' | 'maternity' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  startDate: Date;
  endDate: Date;
  days: number;
  reason: string;
  status: LeaveStatus;
  approvedBy?: string;
  createdAt: Date;
}

// ── Notifications ──────────────────────────────────────────────────────────
export type NotifType = 'task' | 'leave' | 'approval' | 'contract' | 'system' | 'mention';

export interface AppNotification {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  read: boolean;
  createdAt: Date;
  link?: string;
}

// ── Contracts ──────────────────────────────────────────────────────────────
export type ContractType = 'vendor' | 'employee' | 'service' | 'nda' | 'license';
export type ContractStatus = 'active' | 'expiring' | 'expired' | 'draft';

export interface Contract {
  id: string;
  title: string;
  type: ContractType;
  counterparty: string;
  startDate: Date;
  endDate: Date;
  value?: number;
  status: ContractStatus;
  owner: string;
  tags: string[];
  createdAt: Date;
}

// ── Approval Workflows ─────────────────────────────────────────────────────
export type ApprovalDocType = 'purchase' | 'travel' | 'leave' | 'contract' | 'policy' | 'budget';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'returned';

export interface ApprovalStep {
  stepId: string;
  role: string;
  approverName: string;
  status: ApprovalStatus;
  comment?: string;
  actedAt?: Date;
}

export interface ApprovalDocument {
  id: string;
  title: string;
  type: ApprovalDocType;
  requestedBy: string;
  requestedByName: string;
  currentStep: number;
  steps: ApprovalStep[];
  status: ApprovalStatus;
  createdAt: Date;
  description: string;
}

export interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  requestType: ServiceRequestType;
  requestedBy: string;
  fromDepartmentId: DepartmentType;
  status: ServiceRequestStatus;
  priority: Priority;
  assignedTo?: string;
  createdAt: Date;
  resolvedAt?: Date;
  comments: { authorId: string; text: string; createdAt: Date }[];
}
