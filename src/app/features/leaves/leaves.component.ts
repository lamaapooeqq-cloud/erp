import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest, LeaveStatus, LeaveType } from '../../core/models';
import { EMPLOYEES } from '../../core/data/employees.data';
import { AuthService } from '../../core/services/auth.service';

const TYPE_LABELS: Record<LeaveType, string> = {
  annual: 'Жилийн чөлөө', sick: 'Өвчний чөлөө', unpaid: 'Цалингүй',
  maternity: 'Жирэмсний', other: 'Бусад',
};
const STATUS_META: Record<LeaveStatus, { label: string; color: string; bg: string }> = {
  pending: { label: 'Хүлээгдэж байна', color: '#d97706', bg: 'rgba(245,158,11,0.1)' },
  approved: { label: 'Зөвшөөрсөн', color: '#059669', bg: 'rgba(16,185,129,0.1)' },
  rejected: { label: 'Татгалзсан', color: '#dc2626', bg: 'rgba(239,68,68,0.1)' },
};

@Component({
  selector: 'app-leaves',
  imports: [FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Stats -->
      <div class="grid grid-cols-4 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-500 mb-1">Нийт хүсэлт</p>
          <p class="text-2xl font-bold text-indigo-600">{{ svc.leaves().length }}</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-500 mb-1">Хүлээгдэж байна</p>
          <p class="text-2xl font-bold text-amber-600">{{ svc.pending().length }}</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-500 mb-1">Зөвшөөрсөн</p>
          <p class="text-2xl font-bold text-emerald-600">{{ svc.approved().length }}</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-500 mb-1">Татгалзсан</p>
          <p class="text-2xl font-bold text-red-600">{{ svc.rejected().length }}</p>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-6">

        <!-- New request form -->
        <div class="card p-5 space-y-4">
          <h3 class="font-bold text-slate-800 flex items-center gap-2">
            <span class="text-lg">🌴</span> Чөлөөний хүсэлт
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
            <label class="label">Чөлөөний төрөл</label>
            <select [(ngModel)]="form.type" class="input">
              @for (t of leaveTypes; track t.value) {
                <option [value]="t.value">{{ t.label }}</option>
              }
            </select>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Эхлэх огноо</label>
              <input [(ngModel)]="form.startDate" type="date" class="input" />
            </div>
            <div>
              <label class="label">Дуусах огноо</label>
              <input [(ngModel)]="form.endDate" type="date" class="input" />
            </div>
          </div>
          <div>
            <label class="label">Шалтгаан</label>
            <textarea [(ngModel)]="form.reason" rows="3" class="input resize-none" placeholder="Чөлөо авах шалтгаан..."></textarea>
          </div>
          @if (formError()) {
            <p class="text-red-500 text-sm">{{ formError() }}</p>
          }
          @if (submitted()) {
            <p class="text-green-600 text-sm font-medium">✓ Хүсэлт илгээгдлээ</p>
          }
          <button (click)="submit()" class="btn-primary w-full">Хүсэлт илгээх</button>
        </div>

        <!-- Leave list -->
        <div class="card col-span-2 p-5">
          <!-- Filter tabs -->
          <div class="flex gap-2 mb-4">
            @for (tab of tabs; track tab.key) {
              <button (click)="activeTab.set(tab.key)"
                class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                [class]="activeTab() === tab.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'">
                {{ tab.label }}
                @if (tab.count() > 0) {
                  <span class="ml-1.5 text-xs px-1.5 py-0.5 rounded-full"
                        [class]="activeTab() === tab.key ? 'bg-white/20 text-white' : 'bg-slate-300 text-slate-600'">
                    {{ tab.count() }}
                  </span>
                }
              </button>
            }
          </div>

          <div class="space-y-3 overflow-y-auto max-h-[480px]">
            @for (req of filteredLeaves(); track req.id) {
              <div class="rounded-xl p-4 border transition-all hover:shadow-sm"
                   style="background: rgba(255,255,255,0.7); border-color: rgba(226,232,240,0.8)">
                <div class="flex items-start justify-between gap-3">
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="font-semibold text-slate-800 text-sm">{{ req.employeeName }}</span>
                      <span class="text-xs px-2 py-0.5 rounded-full font-medium"
                            [style]="'color:' + statusMeta(req.status).color + ';background:' + statusMeta(req.status).bg">
                        {{ statusMeta(req.status).label }}
                      </span>
                    </div>
                    <p class="text-xs text-slate-500 mb-1">{{ typeLabel(req.type) }} · {{ req.days }} хоног</p>
                    <p class="text-xs text-slate-600">{{ fmtDate(req.startDate) }} – {{ fmtDate(req.endDate) }}</p>
                    <p class="text-xs text-slate-500 mt-1 truncate">{{ req.reason }}</p>
                  </div>
                  @if (req.status === 'pending') {
                    <div class="flex gap-2 flex-shrink-0">
                      <button (click)="approve(req.id)"
                        class="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all"
                        style="background: #059669" onmouseenter="this.style.opacity='0.85'" onmouseleave="this.style.opacity='1'">
                        Зөвшөөрөх
                      </button>
                      <button (click)="reject(req.id)"
                        class="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all"
                        style="background: #dc2626" onmouseenter="this.style.opacity='0.85'" onmouseleave="this.style.opacity='1'">
                        Татгалзах
                      </button>
                    </div>
                  }
                </div>
              </div>
            } @empty {
              <div class="text-center py-12 text-slate-400">
                <p class="text-4xl mb-2">📭</p>
                <p class="text-sm">Хүсэлт байхгүй</p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LeavesComponent {
  svc = inject(LeaveService);
  employees = EMPLOYEES;

  activeTab = signal<'all' | 'pending' | 'approved' | 'rejected'>('all');
  formError = signal('');
  submitted = signal(false);

  leaveTypes = Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }));

  form = {
    employeeId: '',
    type: 'annual' as LeaveType,
    startDate: '',
    endDate: '',
    reason: '',
  };

  tabs = [
    { key: 'all' as const, label: 'Бүгд', count: computed(() => this.svc.leaves().length) },
    { key: 'pending' as const, label: 'Хүлээгдэж байна', count: computed(() => this.svc.pending().length) },
    { key: 'approved' as const, label: 'Зөвшөөрсөн', count: computed(() => this.svc.approved().length) },
    { key: 'rejected' as const, label: 'Татгалзсан', count: computed(() => this.svc.rejected().length) },
  ];

  filteredLeaves = computed(() => {
    const tab = this.activeTab();
    const all = this.svc.leaves();
    if (tab === 'all') return all;
    return all.filter(l => l.status === tab);
  });

  statusMeta(s: LeaveStatus) { return STATUS_META[s]; }
  typeLabel(t: LeaveType) { return TYPE_LABELS[t]; }
  fmtDate(d: Date) { return d.toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' }); }

  approve(id: string) { this.svc.approve(id); }
  reject(id: string) { this.svc.reject(id); }

  submit() {
    if (!this.form.employeeId) { this.formError.set('Ажилтан сонгоно уу'); return; }
    if (!this.form.startDate || !this.form.endDate) { this.formError.set('Огноо оруулна уу'); return; }
    const start = new Date(this.form.startDate);
    const end = new Date(this.form.endDate);
    if (end < start) { this.formError.set('Дуусах огноо буруу байна'); return; }
    const days = Math.ceil((end.getTime() - start.getTime()) / 86400_000) + 1;
    const emp = EMPLOYEES.find(e => e.id === this.form.employeeId)!;
    this.formError.set('');
    this.svc.submit({
      employeeId: this.form.employeeId,
      employeeName: emp.name,
      type: this.form.type,
      startDate: start,
      endDate: end,
      days,
      reason: this.form.reason,
    });
    this.submitted.set(true);
    this.form.reason = '';
    this.form.startDate = '';
    this.form.endDate = '';
    this.form.employeeId = '';
    setTimeout(() => this.submitted.set(false), 2500);
  }
}
