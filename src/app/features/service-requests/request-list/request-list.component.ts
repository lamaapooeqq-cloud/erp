import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServiceRequestService } from '../../../core/services/service-request.service';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { ServiceRequest } from '../../../core/models';

@Component({
  selector: 'app-request-list',
  imports: [RouterLink, FormsModule],
  template: `
    <div class="space-y-5">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold text-slate-900">Дэд бүтцийн хүсэлтүүд</h2>
          <p class="text-slate-400 text-sm mt-0.5">{{ filtered().length }} хүсэлт</p>
        </div>
        <a routerLink="/requests/new" class="btn-primary flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Шинэ хүсэлт
        </a>
      </div>

      <!-- Filters -->
      <div class="card p-4 flex flex-wrap gap-3 items-center">
        <input [(ngModel)]="search" placeholder="Хайх..." class="input w-44" />
        <div class="flex gap-2">
          @for (f of statusFilters; track f.value) {
            <button (click)="setStatus(f.value)"
              class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
              [class]="activeStatus() === f.value
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'">
              {{ f.label }}
            </button>
          }
        </div>
        <div class="flex gap-2">
          @for (t of typeFilters; track t.value) {
            <button (click)="setType(t.value)"
              class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
              [class]="activeType() === t.value
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'">
              {{ t.label }}
            </button>
          }
        </div>
      </div>

      <!-- Cards -->
      <div class="space-y-3">
        @for (req of filtered(); track req.id) {
          <div class="card p-5 hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between gap-4">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3 flex-wrap">
                  <span class="text-xs font-mono text-slate-400">{{ req.id }}</span>
                  <span class="badge" [class]="typeClass(req.requestType)">{{ typeLabel(req.requestType) }}</span>
                  <span class="badge" [class]="priorityClass(req.priority)">{{ priorityLabel(req.priority) }}</span>
                </div>
                <h3 class="text-base font-semibold text-slate-900 mt-2">{{ req.title }}</h3>
                <p class="text-sm text-slate-500 mt-1 line-clamp-2">{{ req.description }}</p>
              </div>
              <span class="badge flex-shrink-0" [class]="statusClass(req.status)">{{ statusLabel(req.status) }}</span>
            </div>

            <div class="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <div class="flex items-center gap-4 text-xs text-slate-400">
                <span>Хүсэлт гаргасан: <strong class="text-slate-600">{{ requesterName(req.requestedBy) }}</strong></span>
                <span>Газар: <strong class="text-slate-600">{{ deptName(req.fromDepartmentId) }}</strong></span>
                @if (req.assignedTo) {
                  <span>Хариуцсан: <strong class="text-slate-600">{{ assigneeName(req.assignedTo) }}</strong></span>
                }
                <span>{{ formatDate(req.createdAt) }}</span>
              </div>

              <!-- Infra actions -->
              @if (isInfra() && req.status === 'pending') {
                <div class="flex gap-2">
                  <button (click)="assign(req)" class="btn-secondary text-xs py-1">
                    Хүлээж авах
                  </button>
                </div>
              }
              @if (isInfra() && req.status === 'in_progress' && req.assignedTo === currentUserId()) {
                <div class="flex gap-2">
                  <button (click)="resolve(req.id, 'done')" class="btn-primary text-xs py-1">Дууссан</button>
                  <button (click)="resolve(req.id, 'rejected')" class="btn-danger text-xs py-1">Татгалзах</button>
                </div>
              }
            </div>

            @if (req.comments.length > 0) {
              <div class="mt-3 space-y-2">
                @for (c of req.comments; track c.createdAt) {
                  <div class="flex gap-2 text-xs">
                    <div class="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 text-[10px]"
                         [style.background]="data.getAvatarColor(c.authorId)">
                      {{ data.getInitials(assigneeName(c.authorId)) }}
                    </div>
                    <div class="bg-slate-50 rounded-lg px-3 py-1.5 flex-1">
                      <span class="font-medium text-slate-700">{{ assigneeName(c.authorId) }}:</span>
                      <span class="text-slate-600 ml-1">{{ c.text }}</span>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        } @empty {
          <div class="card p-16 text-center text-slate-400">Хүсэлт олдсонгүй</div>
        }
      </div>
    </div>
  `,
})
export class RequestListComponent {
  srSvc = inject(ServiceRequestService);
  data = inject(DataService);
  auth = inject(AuthService);

  search = '';
  activeStatus = signal('');
  activeType = signal('');

  currentUserId = computed(() => this.auth.currentUser()?.id ?? '');
  isInfra = computed(() => this.auth.currentUser()?.departmentId === 'infra');

  statusFilters = [
    { value: '', label: 'Бүгд' },
    { value: 'pending', label: 'Хүлээж байна' },
    { value: 'in_progress', label: 'Явагдаж байна' },
    { value: 'done', label: 'Дууссан' },
    { value: 'rejected', label: 'Татгалзсан' },
  ];

  typeFilters = [
    { value: '', label: 'Бүх төрөл' },
    { value: 'db_change', label: 'ӨС' },
    { value: 'server', label: 'Сервер' },
    { value: 'network', label: 'Сүлжээ' },
    { value: 'access', label: 'Хандалт' },
    { value: 'monitoring', label: 'Хяналт' },
  ];

  filtered = computed(() => {
    const q = this.search.toLowerCase();
    const s = this.activeStatus();
    const t = this.activeType();
    return this.srSvc.requests().filter(r => {
      if (q && !r.title.toLowerCase().includes(q)) return false;
      if (s && r.status !== s) return false;
      if (t && r.requestType !== t) return false;
      return true;
    });
  });

  setStatus(v: string) { this.activeStatus.set(v); }
  setType(v: string) { this.activeType.set(v); }

  assign(req: ServiceRequest) {
    this.srSvc.assign(req.id, this.currentUserId());
  }

  resolve(id: string, status: 'done' | 'rejected') {
    this.srSvc.updateStatus(id, status);
  }

  requesterName(id: string) { return this.data.getEmployee(id)?.name ?? id; }
  assigneeName(id: string) { return this.data.getEmployee(id)?.name ?? id; }
  deptName(id: string) { return this.data.getDepartment(id)?.shortName ?? id; }
  formatDate(d: Date) { return new Date(d).toLocaleDateString('mn-MN'); }

  statusClass(s: string) {
    return { pending: 'bg-amber-100 text-amber-700', in_progress: 'bg-indigo-100 text-indigo-700', done: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' }[s] ?? 'bg-slate-100 text-slate-600';
  }
  statusLabel(s: string) {
    return { pending: 'Хүлээж байна', in_progress: 'Явагдаж байна', done: 'Дууссан', rejected: 'Татгалзсан' }[s] ?? s;
  }
  typeClass(t: string) {
    return { db_change: 'bg-purple-100 text-purple-700', server: 'bg-blue-100 text-blue-700', network: 'bg-cyan-100 text-cyan-700', access: 'bg-teal-100 text-teal-700', monitoring: 'bg-orange-100 text-orange-700', other: 'bg-slate-100 text-slate-600' }[t] ?? 'bg-slate-100 text-slate-600';
  }
  typeLabel(t: string) {
    return { db_change: 'Өгөгдлийн сан', server: 'Сервер', network: 'Сүлжээ', access: 'Хандалт', monitoring: 'Хяналт', other: 'Бусад' }[t] ?? t;
  }
  priorityClass(p: string) {
    return { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-amber-100 text-amber-700', low: 'bg-slate-100 text-slate-600' }[p] ?? 'bg-slate-100 text-slate-600';
  }
  priorityLabel(p: string) {
    return { critical: 'Яаралтай', high: 'Өндөр', medium: 'Дунд', low: 'Бага' }[p] ?? p;
  }
}
