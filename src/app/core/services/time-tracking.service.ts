import { Injectable, signal, computed } from '@angular/core';
import { TimeEntry } from '../models';
import { EMPLOYEES } from '../data/employees.data';

function h(s: string): number {
  let v = 0; for (let i = 0; i < s.length; i++) v = (v * 31 + s.charCodeAt(i)) >>> 0; return v;
}
function det(seed: number, min: number, max: number): number {
  return min + (seed % (max - min + 1));
}

const TASKS = [
  { id: 'task-001', title: 'Нэвтрэх системийн алдаа засварлах' },
  { id: 'task-002', title: 'API гарцын гүйцэтгэлийн дүн шинжилгээ' },
  { id: 'task-003', title: 'Мэдээллийн сан оновчлол' },
  { id: 'task-004', title: 'Хэрэглэгчийн эрхийн удирдлага' },
  { id: 'task-005', title: 'Гэрээний баталгаажуулалт' },
  { id: 'task-006', title: 'Серверийн хүчин чадал нэмэгдүүлэх' },
  { id: 'task-007', title: 'Аюулгүй байдлын аудит' },
  { id: 'task-008', title: 'Төлбөрийн тооцоо шинэчлэл' },
];

function seedEntries(): TimeEntry[] {
  const entries: TimeEntry[] = [];
  const now = new Date();
  const empSample = EMPLOYEES.slice(0, 12);

  empSample.forEach(emp => {
    for (let d = 6; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      const seed = h(emp.id + d.toString());
      const taskIdx = det(seed, 0, TASKS.length - 1);
      const task = TASKS[taskIdx];
      const hrs = det(h(emp.id + d + 'h'), 1, 8);
      entries.push({
        id: `te-${emp.id}-${d}`,
        taskId: task.id,
        taskTitle: task.title,
        employeeId: emp.id,
        date,
        hours: hrs,
        description: `${task.title} дээр ажиллав`,
      });
    }
  });
  return entries;
}

@Injectable({ providedIn: 'root' })
export class TimeTrackingService {
  private _entries = signal<TimeEntry[]>(seedEntries());

  entries = this._entries.asReadonly();

  totalByEmployee = computed(() => {
    const map = new Map<string, number>();
    this._entries().forEach(e => {
      map.set(e.employeeId, (map.get(e.employeeId) ?? 0) + e.hours);
    });
    return map;
  });

  entriesByEmployee(empId: string) {
    return this._entries().filter(e => e.employeeId === empId);
  }

  logHours(entry: Omit<TimeEntry, 'id'>) {
    const id = 'te-' + Math.random().toString(36).slice(2);
    this._entries.update(list => [{ ...entry, id }, ...list]);
  }

  weekTotal(empId: string): number {
    return this.totalByEmployee().get(empId) ?? 0;
  }
}
