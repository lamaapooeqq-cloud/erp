import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { TaskService } from '../../core/services/task.service';
import { ServiceRequestService } from '../../core/services/service-request.service';
import { DEPARTMENTS } from '../../core/data/departments.data';
import { EMPLOYEES } from '../../core/data/employees.data';
import { Employee, Task } from '../../core/models';

@Component({
  selector: 'app-departments',
  imports: [RouterLink],
  template: `
    <div class="animate-fade-up">

      <!-- Header -->
      <div class="mb-6">
        <p class="text-xs font-bold uppercase tracking-widest text-emerald-500 mb-1">Байгууллага</p>
        <h2 class="text-2xl font-black text-slate-900">Газрууд</h2>
        <p class="text-slate-400 text-sm mt-1">{{ departments.length }} газар · {{ totalCount }} ажилтан</p>
      </div>

      <div class="flex gap-5 items-start">

        <!-- ── Left: department list ── -->
        <div class="flex-1 min-w-0 space-y-4">
          @for (dept of departments; track dept.id) {
            <div class="card overflow-hidden">

              <!-- Dept header (clickable to expand) -->
              <button (click)="toggleDept(dept.id)"
                class="w-full flex items-center justify-between px-6 py-5 text-left transition-all hover:bg-slate-50/50">
                <div class="flex items-center gap-4">
                  <!-- Colorful dept icon -->
                  <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm flex-shrink-0"
                       [style]="'background: linear-gradient(135deg, ' + dept.color + ', ' + dept.color + 'aa); box-shadow: 0 6px 20px ' + dept.color + '44'">
                    {{ dept.shortName }}
                  </div>
                  <div>
                    <p class="font-black text-slate-900 text-base">{{ dept.name }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">{{ employeeCount(dept.id) }} ажилтан</p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <!-- Task count badge -->
                  <span class="text-xs font-bold px-3 py-1.5 rounded-full"
                        [style]="'background:' + dept.color + '15; color:' + dept.color">
                    {{ deptTaskCount(dept.id) }} даалгавар
                  </span>
                  <svg class="w-5 h-5 text-slate-400 transition-transform"
                       [class.rotate-180]="expandedDept() === dept.id"
                       fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                  </svg>
                </div>
              </button>

              <!-- Employee grid -->
              @if (expandedDept() === dept.id) {
                <div class="px-6 pb-6 border-t border-slate-100/60">
                  @for (group of roleGroups(dept.id); track group.role) {
                    <div class="mt-5">
                      <p class="text-[10px] font-black uppercase tracking-widest mb-3"
                         [style]="'color:' + dept.color">{{ group.role }}</p>
                      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                        @for (emp of group.employees; track emp.id) {
                          <button (click)="selectEmployee(emp)"
                            class="flex items-center gap-3 rounded-2xl p-3 text-left transition-all cursor-pointer w-full group"
                            [style]="selectedEmployee()?.id === emp.id
                              ? 'background: rgba(99,102,241,0.1); border: 1.5px solid rgba(99,102,241,0.3); box-shadow: 0 4px 16px rgba(99,102,241,0.12)'
                              : 'background: rgba(248,250,252,0.7); border: 1px solid rgba(226,232,240,0.5);'"
                            onmouseenter="if(this.style.background.includes('rgba(248')) { this.style.background='rgba(255,255,255,0.9)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.08)'; }"
                            onmouseleave="if(this.style.background.includes('rgba(255')) { this.style.background='rgba(248,250,252,0.7)'; this.style.boxShadow=''; }">
                            <div class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                                 [style]="'background: linear-gradient(135deg, ' + data.getAvatarColor(emp.id) + ', ' + data.getAvatarColor(emp.id) + 'cc)'">
                              {{ data.getInitials(emp.name) }}
                            </div>
                            <div class="min-w-0">
                              <p class="text-xs font-bold truncate transition-colors"
                                 [style]="selectedEmployee()?.id === emp.id ? 'color:#6366f1' : 'color:#1e293b'">
                                {{ shortName(emp.name) }}
                              </p>
                              <p class="text-[10px] text-slate-400 truncate">
                                {{ personTaskCount(emp.id) > 0 ? personTaskCount(emp.id) + ' даалгавар' : 'Даалгаваргүй' }}
                              </p>
                            </div>
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>

        <!-- ── Right: employee detail panel ── -->
        @if (selectedEmployee()) {
          <div class="w-96 flex-shrink-0 space-y-4 animate-fade-up sticky top-0">

            <!-- Employee card -->
            <div class="card p-6">
              <div class="flex items-start justify-between mb-5">
                <div class="flex items-center gap-4">
                  <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-base"
                       [style]="'background: linear-gradient(135deg, ' + data.getAvatarColor(selectedEmployee()!.id) + ', ' + data.getAvatarColor(selectedEmployee()!.id) + 'aa); box-shadow: 0 8px 24px ' + data.getAvatarColor(selectedEmployee()!.id) + '44'">
                    {{ data.getInitials(selectedEmployee()!.name) }}
                  </div>
                  <div>
                    <p class="font-black text-slate-900 text-base leading-snug">{{ selectedEmployee()!.name }}</p>
                    <p class="text-xs font-semibold mt-1"
                       [style]="'color:' + deptColor(selectedEmployee()!.departmentId)">
                      {{ selectedEmployee()!.role }}
                    </p>
                  </div>
                </div>
                <button (click)="selectedEmployee.set(null)"
                  class="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <div class="space-y-2">
                <div class="flex items-center gap-2.5 text-xs">
                  <svg class="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  <span class="text-slate-600 font-medium">{{ selectedEmployee()!.email }}</span>
                </div>
                <div class="flex items-center gap-2.5 text-xs">
                  <svg class="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                  </svg>
                  <span class="font-semibold" [style]="'color:' + deptColor(selectedEmployee()!.departmentId)">
                    {{ deptName(selectedEmployee()!.departmentId) }}
                  </span>
                </div>
              </div>

              <!-- Mini stats -->
              <div class="grid grid-cols-3 gap-2 mt-5 pt-5 border-t border-slate-100/60">
                <div class="text-center rounded-xl py-3" style="background:rgba(99,102,241,0.06)">
                  <p class="text-xl font-black text-indigo-600">{{ personStats().total }}</p>
                  <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400 mt-0.5">Нийт</p>
                </div>
                <div class="text-center rounded-xl py-3" style="background:rgba(239,68,68,0.06)">
                  <p class="text-xl font-black text-red-500">{{ personStats().blocked }}</p>
                  <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400 mt-0.5">Хориглогдсон</p>
                </div>
                <div class="text-center rounded-xl py-3" style="background:rgba(16,185,129,0.06)">
                  <p class="text-xl font-black text-emerald-600">{{ personStats().done }}</p>
                  <p class="text-[10px] font-bold uppercase tracking-wide text-slate-400 mt-0.5">Дууссан</p>
                </div>
              </div>
            </div>

            <!-- Their tasks -->
            <div class="card overflow-hidden">
              <div class="px-5 py-4 border-b border-slate-100/60 flex items-center justify-between">
                <h3 class="font-bold text-slate-900 text-sm">Оролцдог даалгаврууд</h3>
                <span class="text-xs font-bold text-slate-400">{{ personTasks().length }}</span>
              </div>

              @if (personTasks().length === 0) {
                <div class="flex flex-col items-center py-12 text-slate-400">
                  <svg class="w-10 h-10 mb-2 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
                  </svg>
                  <p class="text-xs font-medium">Даалгавар байхгүй</p>
                </div>
              }

              <div class="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                @for (task of personTasks(); track task.id) {
                  <a [routerLink]="['/tasks', task.id]"
                     class="block px-5 py-3.5 hover:bg-indigo-50/40 transition-colors group">
                    <div class="flex items-start gap-3">
                      <div class="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5"
                           [style.background]="priorityColor(task.priority)"></div>
                      <div class="flex-1 min-w-0">
                        <p class="text-xs font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors leading-snug truncate">
                          {{ task.title }}
                        </p>
                        <!-- Show which step this person is on -->
                        <div class="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span class="badge text-[10px] py-0.5 px-2" [class]="statusClass(task.status)">
                            {{ statusLabel(task.status) }}
                          </span>
                          @for (step of task.workflow; track step.stepId) {
                            @if (step.assigneeId === selectedEmployee()!.id) {
                              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                                    [class]="stepBadge(step.status)">
                                {{ step.role }}
                              </span>
                            }
                          }
                        </div>
                      </div>
                    </div>
                  </a>
                }
              </div>
            </div>

            <!-- Service requests (for infra) -->
            @if (personRequests().length > 0) {
              <div class="card overflow-hidden">
                <div class="px-5 py-4 border-b border-slate-100/60 flex items-center justify-between">
                  <h3 class="font-bold text-slate-900 text-sm">Дэд бүтцийн хүсэлт</h3>
                  <span class="text-xs font-bold text-slate-400">{{ personRequests().length }}</span>
                </div>
                <div class="divide-y divide-slate-50 max-h-64 overflow-y-auto">
                  @for (req of personRequests(); track req.id) {
                    <div class="px-5 py-3.5">
                      <p class="text-xs font-semibold text-slate-800 leading-snug">{{ req.title }}</p>
                      <div class="flex items-center gap-2 mt-1">
                        <span class="w-1.5 h-1.5 rounded-full" [style.background]="srStatusColor(req.status)"></span>
                        <span class="text-[10px] text-slate-400">{{ srStatusLabel(req.status) }}</span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class DepartmentsComponent {
  data = inject(DataService);
  taskSvc = inject(TaskService);
  srSvc = inject(ServiceRequestService);

  departments = DEPARTMENTS;
  totalCount = EMPLOYEES.length;
  expandedDept = signal<string | null>(null);
  selectedEmployee = signal<Employee | null>(null);

  personTasks = computed(() => {
    const emp = this.selectedEmployee();
    if (!emp) return [];
    return this.taskSvc.tasks().filter(t => t.workflow.some(s => s.assigneeId === emp.id));
  });

  personRequests = computed(() => {
    const emp = this.selectedEmployee();
    if (!emp) return [];
    return this.srSvc.requests().filter(r => r.assignedTo === emp.id || r.requestedBy === emp.id);
  });

  personStats = computed(() => {
    const tasks = this.personTasks();
    return {
      total:   tasks.length,
      blocked: tasks.filter(t => t.status === 'blocked').length,
      done:    tasks.filter(t => t.status === 'done').length,
    };
  });

  toggleDept(id: string) {
    this.expandedDept.update(cur => cur === id ? null : id);
    if (this.expandedDept() !== id) this.selectedEmployee.set(null);
  }

  selectEmployee(emp: Employee) {
    this.selectedEmployee.set(this.selectedEmployee()?.id === emp.id ? null : emp);
  }

  shortName(name: string) {
    const parts = name.trim().split(/\s+/);
    if (parts.length < 2) return name;
    return parts[0];
  }

  employeeCount(deptId: string) { return EMPLOYEES.filter(e => e.departmentId === deptId).length; }

  deptTaskCount(deptId: string) {
    return this.taskSvc.tasks().filter(t =>
      t.workflow.some(s => {
        const emp = this.data.getEmployee(s.assigneeId);
        return emp?.departmentId === deptId;
      })
    ).length;
  }

  personTaskCount(empId: string) {
    return this.taskSvc.tasks().filter(t => t.workflow.some(s => s.assigneeId === empId)).length;
  }

  roleGroups(deptId: string) {
    const emps = EMPLOYEES.filter(e => e.departmentId === deptId);
    const roleOrder = [
      'Дарга', 'Шинжээч', 'Ахлах хөгжүүлэгч', 'Хөгжүүлэгч', 'Тестер',
      'Системийн админ', 'Сүлжээний админ', 'Дата аналист', 'Мониторинг инженер',
      'Өгөгдлийн сангийн админ', 'Төслийн менежер', 'Хуульч', 'Нягтлан',
      'МАБ', 'КАБ', 'Эрсдэл нийцлийн менежер',
    ];
    const grouped = new Map<string, Employee[]>();
    for (const emp of emps) {
      if (!grouped.has(emp.role)) grouped.set(emp.role, []);
      grouped.get(emp.role)!.push(emp);
    }
    return roleOrder.filter(r => grouped.has(r)).map(role => ({ role, employees: grouped.get(role)! }));
  }

  deptColor(id: string) { return DEPARTMENTS.find(d => d.id === id)?.color ?? '#6366f1'; }
  deptName(id: string)  { return DEPARTMENTS.find(d => d.id === id)?.name ?? id; }
  priorityColor(p: string) { return { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#e2e8f0' }[p] ?? '#e2e8f0'; }

  statusClass(s: string) {
    const m: Record<string, string> = {
      new: 'bg-slate-100 text-slate-600', in_progress: 'bg-indigo-100 text-indigo-700',
      review: 'bg-violet-100 text-violet-700', done: 'bg-emerald-100 text-emerald-700',
      blocked: 'bg-red-100 text-red-700', returned: 'bg-orange-100 text-orange-700',
    };
    return m[s] ?? 'bg-slate-100 text-slate-600';
  }

  statusLabel(s: string) {
    const m: Record<string, string> = {
      new: 'Шинэ', in_progress: 'Явагдаж байна', review: 'Хянаж байна',
      done: 'Дууссан', blocked: 'Хориглогдсон', returned: 'Буцаасан',
    };
    return m[s] ?? s;
  }

  stepBadge(s: string) {
    return {
      done: 'bg-emerald-100 text-emerald-700',
      in_progress: 'bg-indigo-100 text-indigo-700',
      returned: 'bg-orange-100 text-orange-700',
      pending: 'bg-slate-100 text-slate-500',
    }[s] ?? 'bg-slate-100 text-slate-500';
  }

  srStatusColor(s: string) { return { pending: '#f59e0b', in_progress: '#6366f1', done: '#10b981', rejected: '#ef4444' }[s] ?? '#94a3b8'; }
  srStatusLabel(s: string) { return { pending: 'Хүлээж байна', in_progress: 'Явагдаж байна', done: 'Дууссан', rejected: 'Татгалзсан' }[s] ?? s; }
}
