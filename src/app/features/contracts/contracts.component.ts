import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ContractService } from '../../core/services/contract.service';
import { Contract, ContractStatus, ContractType } from '../../core/models';

const STATUS_META: Record<ContractStatus, { label: string; color: string; bg: string; dot: string }> = {
  active: { label: 'Идэвхтэй', color: '#059669', bg: 'rgba(16,185,129,0.1)', dot: '#059669' },
  expiring: { label: 'Дуусч байна', color: '#d97706', bg: 'rgba(245,158,11,0.1)', dot: '#d97706' },
  expired: { label: 'Дууссан', color: '#6b7280', bg: 'rgba(107,114,128,0.1)', dot: '#9ca3af' },
  draft: { label: 'Ноорог', color: '#6366f1', bg: 'rgba(99,102,241,0.1)', dot: '#6366f1' },
};

const TYPE_ICONS: Record<ContractType, string> = {
  vendor: '🏭', employee: '👤', service: '⚙️', nda: '🔒', license: '📜',
};

@Component({
  selector: 'app-contracts',
  imports: [FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Alert banner for expiring -->
      @if (svc.expiring().length > 0) {
        <div class="rounded-xl p-4 flex items-center gap-3"
             style="background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.3)">
          <span class="text-2xl">⚠️</span>
          <div>
            <p class="font-semibold text-amber-800">{{ svc.expiring().length }} гэрээ 30 хоногт дуусна</p>
            <p class="text-sm text-amber-700">Цаг тухайд нь сунгалт хийхгүй бол таслагдах болно</p>
          </div>
        </div>
      }

      <!-- Stats -->
      <div class="grid grid-cols-4 gap-4">
        @for (s of stats(); track s.label) {
          <div class="card p-4">
            <p class="text-xs text-slate-500 mb-1">{{ s.label }}</p>
            <p class="text-2xl font-bold" [style]="'color:' + s.color">{{ s.value }}</p>
          </div>
        }
      </div>

      <!-- Filter + Table -->
      <div class="card p-5">
        <div class="flex items-center justify-between mb-4 gap-4">
          <div class="flex gap-2">
            @for (tab of tabs; track tab.key) {
              <button (click)="activeTab.set(tab.key)"
                class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                [class]="activeTab() === tab.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'">
                {{ tab.label }}
              </button>
            }
          </div>
          <input [(ngModel)]="search" placeholder="Хайх..." class="input max-w-xs text-sm py-1.5" />
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs text-slate-500 border-b border-slate-100">
                <th class="pb-2.5 font-medium">Гэрээ</th>
                <th class="pb-2.5 font-medium">Харилцагч</th>
                <th class="pb-2.5 font-medium">Төрөл</th>
                <th class="pb-2.5 font-medium">Дуусах огноо</th>
                <th class="pb-2.5 font-medium">Үнэ дүн</th>
                <th class="pb-2.5 font-medium">Хариуцагч</th>
                <th class="pb-2.5 font-medium">Төлөв</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              @for (c of filtered(); track c.id) {
                <tr class="hover:bg-slate-50/60 cursor-pointer" (click)="selected.set(c)">
                  <td class="py-3 font-medium text-slate-700 max-w-[220px]">
                    <div class="flex items-center gap-2">
                      <span class="text-base">{{ TYPE_ICONS[c.type] }}</span>
                      <span class="truncate">{{ c.title }}</span>
                    </div>
                  </td>
                  <td class="py-3 text-slate-600">{{ c.counterparty }}</td>
                  <td class="py-3 text-slate-500">{{ svc.typeLabel(c.type) }}</td>
                  <td class="py-3">
                    <span [class]="c.status === 'expiring' ? 'text-amber-600 font-semibold' : 'text-slate-600'">
                      {{ fmtDate(c.endDate) }}
                      @if (c.status === 'expiring') {
                        <span class="text-xs ml-1">({{ svc.daysUntilExpiry(c) }}хон)</span>
                      }
                    </span>
                  </td>
                  <td class="py-3 text-slate-600">
                    {{ c.value ? (c.value / 1_000_000).toFixed(0) + 'сая₮' : '—' }}
                  </td>
                  <td class="py-3 text-slate-500 text-xs">{{ c.owner }}</td>
                  <td class="py-3">
                    <span class="px-2 py-0.5 rounded-full text-xs font-medium"
                          [style]="'color:' + statusMeta(c.status).color + ';background:' + statusMeta(c.status).bg">
                      {{ statusMeta(c.status).label }}
                    </span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-12 text-center text-slate-400">Гэрээ олдсонгүй</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Detail panel -->
      @if (selected()) {
        <div class="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 flex items-center justify-end"
             (click)="selected.set(null)">
          <div class="w-96 h-full bg-white shadow-2xl overflow-y-auto p-6"
               (click)="$event.stopPropagation()">
            <div class="flex items-center justify-between mb-6">
              <h3 class="font-bold text-slate-800">Гэрээний дэлгэрэнгүй</h3>
              <button (click)="selected.set(null)" class="text-slate-400 hover:text-slate-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
            <div class="space-y-4">
              <div class="text-3xl text-center">{{ TYPE_ICONS[selected()!.type] }}</div>
              <h4 class="font-semibold text-slate-800 text-center">{{ selected()!.title }}</h4>
              <div class="flex justify-center">
                <span class="px-3 py-1 rounded-full text-sm font-medium"
                      [style]="'color:' + statusMeta(selected()!.status).color + ';background:' + statusMeta(selected()!.status).bg">
                  {{ statusMeta(selected()!.status).label }}
                </span>
              </div>
              <div class="space-y-3 mt-4">
                @for (row of detailRows(); track row.label) {
                  <div class="flex justify-between py-2 border-b border-slate-50">
                    <span class="text-sm text-slate-500">{{ row.label }}</span>
                    <span class="text-sm font-medium text-slate-700">{{ row.value }}</span>
                  </div>
                }
              </div>
              <div class="flex flex-wrap gap-2 mt-2">
                @for (tag of selected()!.tags; track tag) {
                  <span class="px-2 py-0.5 rounded text-xs bg-indigo-50 text-indigo-700">{{ tag }}</span>
                }
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class ContractsComponent {
  svc = inject(ContractService);
  TYPE_ICONS = TYPE_ICONS;
  activeTab = signal<ContractStatus | 'all'>('all');
  search = '';
  selected = signal<Contract | null>(null);

  tabs = [
    { key: 'all' as const, label: 'Бүгд' },
    { key: 'active' as const, label: 'Идэвхтэй' },
    { key: 'expiring' as const, label: '⚠️ Дуусч байна' },
    { key: 'expired' as const, label: 'Дууссан' },
    { key: 'draft' as const, label: 'Ноорог' },
  ];

  stats = computed(() => [
    { label: 'Нийт гэрээ', value: this.svc.contracts().length + '', color: '#6366f1' },
    { label: 'Идэвхтэй', value: this.svc.active().length + '', color: '#059669' },
    { label: 'Дуусч байна', value: this.svc.expiring().length + '', color: '#d97706' },
    { label: 'Дууссан', value: this.svc.expired().length + '', color: '#6b7280' },
  ]);

  filtered = computed(() => {
    let list = this.svc.contracts();
    if (this.activeTab() !== 'all') list = list.filter(c => c.status === this.activeTab());
    if (this.search.trim()) {
      const q = this.search.toLowerCase();
      list = list.filter(c => c.title.toLowerCase().includes(q) || c.counterparty.toLowerCase().includes(q));
    }
    return list;
  });

  detailRows = computed(() => {
    const c = this.selected();
    if (!c) return [];
    return [
      { label: 'Харилцагч', value: c.counterparty },
      { label: 'Төрөл', value: this.svc.typeLabel(c.type) },
      { label: 'Эхлэх огноо', value: this.fmtDate(c.startDate) },
      { label: 'Дуусах огноо', value: this.fmtDate(c.endDate) },
      { label: 'Үнэ дүн', value: c.value ? (c.value / 1_000_000).toFixed(0) + ' сая ₮' : '—' },
      { label: 'Хариуцагч', value: c.owner },
      { label: 'Үүсгэсэн', value: this.fmtDate(c.createdAt) },
    ];
  });

  statusMeta(s: ContractStatus) { return STATUS_META[s]; }
  fmtDate(d: Date) { return d.toLocaleDateString('mn-MN', { year: 'numeric', month: 'short', day: 'numeric' }); }
}
