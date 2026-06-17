import { Injectable, signal, computed } from '@angular/core';
import { LeaveRequest, LeaveStatus, LeaveType } from '../models';
import { EMPLOYEES } from '../data/employees.data';

function h(s: string): number {
  let v = 0; for (let i = 0; i < s.length; i++) v = (v * 31 + s.charCodeAt(i)) >>> 0; return v;
}

const LEAVE_TYPES: LeaveType[] = ['annual', 'sick', 'unpaid', 'maternity', 'other'];
const LEAVE_STATUSES: LeaveStatus[] = ['pending', 'approved', 'approved', 'rejected', 'pending'];
const REASONS = [
  'Жил бүрийн чөлөөт амралт',
  'Эмчийн үзлэгт хамрагдах',
  'Гэр бүлийн нөхцөл байдал',
  'Хувийн хэрэг',
  'Хүүхдийн арчилгаа',
  'Эх орон зүгт зорчих',
  'Эрүүл мэндийн шалтгаан',
  'Гэрлэлтийн ёслол',
];

function seedLeaves(): LeaveRequest[] {
  const leaves: LeaveRequest[] = [];
  const now = new Date();
  EMPLOYEES.slice(0, 15).forEach((emp, i) => {
    const seed = h(emp.id + 'leave');
    const type = LEAVE_TYPES[seed % LEAVE_TYPES.length];
    const status = LEAVE_STATUSES[seed % LEAVE_STATUSES.length];
    const daysAgo = (seed % 30) + 1;
    const start = new Date(now);
    start.setDate(start.getDate() - daysAgo + (i % 4) * 7);
    const days = (seed % 5) + 1;
    const end = new Date(start);
    end.setDate(end.getDate() + days - 1);
    const createdAt = new Date(start);
    createdAt.setDate(createdAt.getDate() - 3);

    leaves.push({
      id: `leave-${i.toString().padStart(3, '0')}`,
      employeeId: emp.id,
      employeeName: emp.name,
      type,
      startDate: start,
      endDate: end,
      days,
      reason: REASONS[seed % REASONS.length],
      status,
      approvedBy: status !== 'pending' ? EMPLOYEES[0].id : undefined,
      createdAt,
    });
  });
  return leaves;
}

@Injectable({ providedIn: 'root' })
export class LeaveService {
  private _leaves = signal<LeaveRequest[]>(seedLeaves());

  leaves = this._leaves.asReadonly();

  pending = computed(() => this._leaves().filter(l => l.status === 'pending'));
  approved = computed(() => this._leaves().filter(l => l.status === 'approved'));
  rejected = computed(() => this._leaves().filter(l => l.status === 'rejected'));

  approve(id: string) {
    this._leaves.update(list =>
      list.map(l => l.id === id ? { ...l, status: 'approved' as LeaveStatus } : l)
    );
  }

  reject(id: string) {
    this._leaves.update(list =>
      list.map(l => l.id === id ? { ...l, status: 'rejected' as LeaveStatus } : l)
    );
  }

  submit(req: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>) {
    const id = 'leave-' + Math.random().toString(36).slice(2);
    this._leaves.update(list => [
      { ...req, id, status: 'pending' as LeaveStatus, createdAt: new Date() },
      ...list,
    ]);
  }
}
