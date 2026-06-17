import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApprovalService } from '../../core/services/approval.service';
import { ApprovalDocument, ApprovalDocType, ApprovalStatus } from '../../core/models';

const STATUS_META: Record<ApprovalStatus, { label: string; color: string; bg: string }> = {
  pending: { label: 'Хүлээгдэж байна', color: '#d97706', bg: 'rgba(245,158,11,0.1)' },
  approved: { label: 'Батлагдсан', color: '#059669', bg: 'rgba(16,185,129,0.1)' },
  rejected: { label: 'Татгалзсан', color: '#dc2626', bg: 'rgba(239,68,68,0.1)' },
  returned: { label: 'Буцаагдсан', color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
};

const TYPE_ICONS: Record<ApprovalDocType, string> = {
  purchase: '🛒', travel: '✈️', leave: '🌴', contract: '📄', policy: '📋', budget: '💰',
};

@Component({
  selector: 'app-approvals',
  imports: [FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Stats -->
      <div class="grid grid-cols-4 gap-4">
        @for (s of stats(); track s.label) {
          <div class="card p-4">
            <p class="text-xs text-slate-500 mb-1">{{ s.label }}</p>
            <p class="text-2xl font-bold" [style]="'color:' + s.color">{{ s.value }}</p>
          </div>
        }
      </div>

      <div class="grid grid-cols-5 gap-6">

        <!-- Document list -->
        <div class="col-span-2 card p-5">
          <div class="flex gap-2 mb-4">
            @for (tab of tabs; track tab.key) {
              <button (click)="activeTab.set(tab.key)"
                class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex-1"
                [class]="activeTab() === tab.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'">
                {{ tab.label }}
              </button>
            }
          </div>

          <div class="space-y-2 overflow-y-auto max-h-[520px]">
            @for (doc of filteredDocs(); track doc.id) {
              <div (click)="selected.set(doc)"
                class="rounded-xl p-3 cursor-pointer transition-all border"
                [style]="selected()?.id === doc.id
                  ? 'background: rgba(99,102,241,0.1); border-color: rgba(99,102,241,0.4)'
                  : 'background: rgba(255,255,255,0.7); border-color: rgba(226,232,240,0.7)'">
                <div class="flex items-start gap-2">
                  <span class="text-xl">{{ TYPE_ICONS[doc.type] }}</span>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-slate-800 truncate">{{ doc.title }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">{{ doc.requestedByName }} · {{ fmtDate(doc.createdAt) }}</p>
                    <div class="flex items-center gap-2 mt-1.5">
                      <span class="text-xs px-2 py-0.5 rounded-full font-medium"
                            [style]="'color:' + statusMeta(doc.status).color + ';background:' + statusMeta(doc.status).bg">
                        {{ statusMeta(doc.status).label }}
                      </span>
                      <span class="text-xs text-slate-400">{{ svc.typeLabel(doc.type) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="text-center py-10 text-slate-400 text-sm">Баримт байхгүй</div>
            }
          </div>
        </div>

        <!-- Detail panel -->
        <div class="col-span-3">
          @if (selected()) {
            <div class="card p-6 space-y-5">
              <div class="flex items-start justify-between">
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-2xl">{{ TYPE_ICONS[selected()!.type] }}</span>
                    <h3 class="font-bold text-slate-800">{{ selected()!.title }}</h3>
                  </div>
                  <p class="text-sm text-slate-500">{{ selected()!.description }}</p>
                  <div class="flex items-center gap-3 mt-2">
                    <span class="text-xs text-slate-500">Хүссэн: {{ selected()!.requestedByName }}</span>
                    <span class="text-xs text-slate-400">{{ fmtDate(selected()!.createdAt) }}</span>
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium"
                          [style]="'color:' + statusMeta(selected()!.status).color + ';background:' + statusMeta(selected()!.status).bg">
                      {{ statusMeta(selected()!.status).label }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Approval chain stepper -->
              <div>
                <h4 class="text-sm font-semibold text-slate-600 mb-3">Батлах дараалал</h4>
                <div class="relative">
                  @for (step of selected()!.steps; track step.stepId; let i = $index; let last = $last) {
                    <div class="flex items-start gap-3 relative">
                      <!-- connector line -->
                      @if (!last) {
                        <div class="absolute left-4 top-9 bottom-0 w-0.5"
                             [style]="'background:' + (step.status === 'approved' ? '#10b981' : 'rgba(226,232,240,1)')"></div>
                      }

                      <!-- Step circle -->
                      <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 z-10 font-bold border-2"
                           [style]="step.status === 'approved' ? 'background:#10b981;border-color:#10b981;color:white'
                                  : step.status === 'rejected' ? 'background:#ef4444;border-color:#ef4444;color:white'
                                  : step.status === 'pending' && i === selected()!.currentStep ? 'background:#6366f1;border-color:#6366f1;color:white'
                                  : 'background:white;border-color:#e2e8f0;color:#94a3b8'">
                        {{ step.status === 'approved' ? '✓' : step.status === 'rejected' ? '✕' : (i + 1) }}
                      </div>

                      <!-- Step info -->
                      <div class="flex-1 pb-4">
                        <div class="flex items-center justify-between">
                          <div>
                            <p class="text-sm font-medium text-slate-800">{{ step.approverName }}</p>
                            <p class="text-xs text-slate-500">{{ step.role }}</p>
                          </div>
                          <div class="flex items-center gap-2">
                            @if (step.actedAt) {
                              <span class="text-xs text-slate-400">{{ fmtDate(step.actedAt) }}</span>
                            }
                            <span class="text-xs px-2 py-0.5 rounded-full font-medium"
                                  [style]="'color:' + statusMeta(step.status).color + ';background:' + statusMeta(step.status).bg">
                              {{ statusMeta(step.status).label }}
                            </span>
                          </div>
                        </div>
                        @if (step.comment) {
                          <p class="text-xs text-slate-500 mt-1 italic">{{ step.comment }}</p>
                        }
                        <!-- Action buttons for active step -->
                        @if (step.status === 'pending' && i === selected()!.currentStep && selected()!.status === 'pending') {
                          <div class="flex gap-2 mt-2">
                            <button (click)="approve(step.stepId)"
                              class="px-3 py-1 rounded-lg text-xs font-medium text-white"
                              style="background:#059669">Зөвшөөрөх</button>
                            <button (click)="reject(step.stepId)"
                              class="px-3 py-1 rounded-lg text-xs font-medium text-white"
                              style="background:#dc2626">Татгалзах</button>
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          } @else {
            <div class="card p-12 text-center">
              <p class="text-4xl mb-3">📋</p>
              <p class="text-slate-400 text-sm">Баримт сонгоно уу</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ApprovalsComponent {
  svc = inject(ApprovalService);
  TYPE_ICONS = TYPE_ICONS;
  activeTab = signal<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  selected = signal<ApprovalDocument | null>(null);

  tabs = [
    { key: 'all' as const, label: 'Бүгд' },
    { key: 'pending' as const, label: 'Хүлээгдэж байна' },
    { key: 'approved' as const, label: 'Батлагдсан' },
    { key: 'rejected' as const, label: 'Татгалзсан' },
  ];

  stats = computed(() => [
    { label: 'Нийт баримт', value: this.svc.docs().length + '', color: '#6366f1' },
    { label: 'Хүлээгдэж байна', value: this.svc.pending().length + '', color: '#d97706' },
    { label: 'Батлагдсан', value: this.svc.approved().length + '', color: '#059669' },
    { label: 'Татгалзсан', value: this.svc.rejected().length + '', color: '#dc2626' },
  ]);

  filteredDocs = computed(() => {
    const tab = this.activeTab();
    if (tab === 'all') return this.svc.docs();
    return this.svc.docs().filter(d => d.status === tab);
  });

  statusMeta(s: ApprovalStatus) { return STATUS_META[s]; }
  fmtDate(d: Date) { return d.toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' }); }

  approve(stepId: string) {
    const doc = this.selected();
    if (!doc) return;
    this.svc.approve(doc.id, stepId, 'Зөвшөөрсөн');
    this.selected.set(this.svc.docs().find(d => d.id === doc.id) ?? null);
  }

  reject(stepId: string) {
    const doc = this.selected();
    if (!doc) return;
    this.svc.reject(doc.id, stepId, 'Татгалзсан');
    this.selected.set(this.svc.docs().find(d => d.id === doc.id) ?? null);
  }
}
