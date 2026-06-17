import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TimeTrackingService } from '../../core/services/time-tracking.service';
import { EMPLOYEES } from '../../core/data/employees.data';

@Component({
  selector: 'app-time-tracking',
  imports: [FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Stats row -->
      <div class="grid grid-cols-4 gap-4">
        @for (stat of stats(); track stat.label) {
          <div class="card p-4">
            <p class="text-xs font-medium text-slate-500 mb-1">{{ stat.label }}</p>
            <p class="text-2xl font-bold" [style]="'color:' + stat.color">{{ stat.value }}</p>
          </div>
        }
      </div>

      <div class="grid grid-cols-3 gap-6">

        <!-- Log hours form -->
        <div class="card p-5 space-y-4">
          <h3 class="font-bold text-slate-800 flex items-center gap-2">
            <span class="text-lg">⏱</span> Цаг бүртгэх
          </h3>

          <div>
            <label class="label">Ажилтан</label>
            <select [(ngModel)]="form.employeeId" class="input">
              <option value="">Сонгох...</option>
              @for (e of employees; track e.id) {
                <option [value]="e.id">{{ e.name }}</option>
              }
            </select>
          </div>
          <div>
            <label class="label">Даалгавар</label>
            <input [(ngModel)]="form.taskTitle" placeholder="Даалгаврын нэр..." class="input" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Огноо</label>
              <input [(ngModel)]="form.date" type="date" class="input" [max]="today" />
            </div>
            <div>
              <label class="label">Цаг</label>
              <select [(ngModel)]="form.hours" class="input">
                @for (h of [1,2,3,4,5,6,7,8]; track h) {
                  <option [value]="h">{{ h }}ц</option>
                }
              </select>
            </div>
          </div>
          <div>
            <label class="label">Тайлбар</label>
            <textarea [(ngModel)]="form.description" rows="2" class="input resize-none" placeholder="Юу хийсэн..."></textarea>
          </div>
          @if (saved()) {
            <p class="text-green-600 text-sm font-medium">✓ Амжилттай хадгаллаа</p>
          }
          <button (click)="log()" class="btn-primary w-full">Бүртгэх</button>
        </div>

        <!-- Employee workload -->
        <div class="card col-span-2 p-5">
          <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span class="text-lg">📊</span> Долоо хоногийн ачаалал
          </h3>
          <div class="space-y-3 overflow-y-auto max-h-96">
            @for (emp of topEmployees(); track emp.id) {
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                     style="background: linear-gradient(135deg,#6366f1,#8b5cf6)">
                  {{ initials(emp.name) }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex justify-between items-center mb-1">
                    <span class="text-sm font-medium text-slate-700 truncate">{{ emp.name }}</span>
                    <span class="text-sm font-bold" [class]="emp.hrs > 40 ? 'text-red-600' : emp.hrs > 32 ? 'text-amber-600' : 'text-green-600'">
                      {{ emp.hrs }}ц
                    </span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-2">
                    <div class="h-2 rounded-full transition-all"
                         [style]="'width:' + pct(emp.hrs) + '%;background:' + barColor(emp.hrs)"></div>
                  </div>
                </div>
                <span class="text-xs text-slate-400 w-12 text-right">{{ pct(emp.hrs) }}%</span>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Recent log -->
      <div class="card p-5">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span class="text-lg">📋</span> Сүүлийн бүртгэлүүд
        </h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs text-slate-500 border-b border-slate-100">
                <th class="pb-2 font-medium">Ажилтан</th>
                <th class="pb-2 font-medium">Даалгавар</th>
                <th class="pb-2 font-medium">Огноо</th>
                <th class="pb-2 font-medium text-right">Цаг</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              @for (e of recentEntries(); track e.id) {
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2.5 font-medium text-slate-700">{{ empName(e.employeeId) }}</td>
                  <td class="py-2.5 text-slate-600 truncate max-w-xs">{{ e.taskTitle }}</td>
                  <td class="py-2.5 text-slate-500">{{ fmtDate(e.date) }}</td>
                  <td class="py-2.5 text-right font-bold text-indigo-600">{{ e.hours }}ц</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class TimeTrackingComponent {
  svc = inject(TimeTrackingService);
  employees = EMPLOYEES;
  today = new Date().toISOString().split('T')[0];
  saved = signal(false);

  form = {
    employeeId: '',
    taskTitle: '',
    taskId: 'task-001',
    date: this.today,
    hours: 4,
    description: '',
  };

  stats = computed(() => {
    const all = this.svc.entries();
    const totalHrs = all.reduce((s, e) => s + e.hours, 0);
    const today = all.filter(e => e.date.toDateString() === new Date().toDateString());
    const todayHrs = today.reduce((s, e) => s + e.hours, 0);
    const uniqueEmp = new Set(all.map(e => e.employeeId)).size;
    return [
      { label: 'Нийт цаг (7 хоног)', value: totalHrs + 'ц', color: '#6366f1' },
      { label: 'Өнөөдөр', value: todayHrs + 'ц', color: '#10b981' },
      { label: 'Идэвхтэй ажилтан', value: uniqueEmp + '', color: '#f59e0b' },
      { label: 'Дундаж/ажилтан', value: Math.round(totalHrs / Math.max(uniqueEmp, 1)) + 'ц', color: '#8b5cf6' },
    ];
  });

  topEmployees = computed(() => {
    const map = this.svc.totalByEmployee();
    return EMPLOYEES
      .map(e => ({ ...e, hrs: map.get(e.id) ?? 0 }))
      .filter(e => e.hrs > 0)
      .sort((a, b) => b.hrs - a.hrs)
      .slice(0, 10);
  });

  recentEntries = computed(() => this.svc.entries().slice(0, 20));

  pct(hrs: number) { return Math.min(Math.round(hrs / 40 * 100), 100); }
  barColor(hrs: number) { return hrs > 40 ? '#ef4444' : hrs > 32 ? '#f59e0b' : '#6366f1'; }
  initials(name: string) { return name.split(' ').map(p => p[0]).join('').slice(0, 2); }
  empName(id: string) { return EMPLOYEES.find(e => e.id === id)?.name ?? id; }
  fmtDate(d: Date) { return d.toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' }); }

  log() {
    if (!this.form.employeeId || !this.form.taskTitle) return;
    const emp = EMPLOYEES.find(e => e.id === this.form.employeeId)!;
    this.svc.logHours({
      taskId: this.form.taskId,
      taskTitle: this.form.taskTitle,
      employeeId: this.form.employeeId,
      date: new Date(this.form.date),
      hours: Number(this.form.hours),
      description: this.form.description,
    });
    this.saved.set(true);
    this.form.taskTitle = '';
    this.form.description = '';
    setTimeout(() => this.saved.set(false), 2000);
  }
}
