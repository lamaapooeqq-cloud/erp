import { Injectable } from '@angular/core';
import { Department, Employee, GovernmentSystem } from '../models';
import { DEPARTMENTS } from '../data/departments.data';
import { EMPLOYEES } from '../data/employees.data';
import { SYSTEMS } from '../data/systems.data';

@Injectable({ providedIn: 'root' })
export class DataService {
  getDepartments(): Department[] { return DEPARTMENTS; }
  getDepartment(id: string): Department | undefined { return DEPARTMENTS.find(d => d.id === id); }

  getEmployees(): Employee[] { return EMPLOYEES; }
  getEmployee(id: string): Employee | undefined { return EMPLOYEES.find(e => e.id === id); }
  getEmployeesByDept(deptId: string): Employee[] { return EMPLOYEES.filter(e => e.departmentId === deptId); }
  getEmployeesByRole(deptId: string, role: string): Employee[] {
    return EMPLOYEES.filter(e => e.departmentId === deptId && e.role === role);
  }

  getSystems(): GovernmentSystem[] { return SYSTEMS; }
  getSystem(id: number): GovernmentSystem | undefined { return SYSTEMS.find(s => s.id === id); }
  getSystemsByDept(deptId: string): GovernmentSystem[] { return SYSTEMS.filter(s => s.departmentId === deptId); }

  getInitials(name: string): string {
    return name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  getAvatarColor(id: string): string {
    const colors = ['#6366f1','#8b5cf6','#ec4899','#0ea5e9','#10b981','#f59e0b','#ef4444','#14b8a6'];
    const idx = id.charCodeAt(id.length - 1) % colors.length;
    return colors[idx];
  }
}
