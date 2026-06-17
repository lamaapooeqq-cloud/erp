import { Component, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { TaskService } from '../../core/services/task.service';
import { SYSTEMS } from '../../core/data/systems.data';
import { DEPARTMENTS } from '../../core/data/departments.data';

@Component({
  selector: 'app-systems',
  imports: [FormsModule],
  template: `
    <div class="space-y-5 animate-fade-up">

      <!-- Header -->
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-pink-500 mb-1">Каталог</p>
        <h2 class="text-2xl font-black text-slate-900">Засгийн газрын системүүд</h2>
      </div>

      <!-- Filters -->
      <div class="card p-4 flex flex-wrap gap-3 items-center">
        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
               fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
          </svg>
          <input [(ngModel)]="search" placeholder="Нэр, код, байгууллагаар хайх..." class="input pl-9 w-64"/>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button (click)="activeDept.set('')"
            class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
            [style]="activeDept() === ''
              ? 'background:#0f172a; color:#fff; box-shadow: 0 4px 12px rgba(15,23,42,0.3)'
              : 'background:rgba(255,255,255,0.7); color:#64748b; border:1px solid rgba(226,232,240,0.8)'">
            Бүгд ({{ systems.length }})
          </button>
          @for (dept of depts; track dept.id) {
            <button (click)="activeDept.set(dept.id)"
              class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
              [style]="activeDept() === dept.id
                ? 'background:' + dept.color + '; color:#fff; box-shadow: 0 4px 12px ' + dept.color + '55'
                : 'background:rgba(255,255,255,0.7); color:#64748b; border:1px solid rgba(226,232,240,0.8)'">
              {{ dept.shortName }} ({{ deptCount(dept.id) }})
            </button>
          }
        </div>
        <span class="ml-auto text-xs font-semibold text-slate-400">{{ filtered().length }} систем</span>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-slate-100/80" style="background:rgba(248,250,252,0.6);">
              <th class="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest w-8">#</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Код</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Системийн нэр</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Эзэмшигч</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Газар</th>
              <th class="text-right px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Нийт ажил</th>
              <th class="text-right px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Явагдаж</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            @for (sys of filtered(); track sys.id; let i = $index) {
              <tr (click)="goToSystem(sys.id)"
                  class="group hover:bg-indigo-50/30 transition-all cursor-pointer">
                <td class="px-5 py-3.5 text-slate-400 text-xs font-medium">{{ i + 1 }}</td>
                <td class="px-4 py-3.5">
                  <span class="font-mono text-xs font-black px-2.5 py-1 rounded-lg"
                        style="background:rgba(99,102,241,0.08); color:#6366f1">
                    {{ sys.code }}
                  </span>
                </td>
                <td class="px-4 py-3.5">
                  <div class="flex items-center gap-2">
                    <p class="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors text-sm leading-snug">
                      {{ sys.name }}
                    </p>
                    <svg class="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </div>
                </td>
                <td class="px-4 py-3.5 text-xs font-bold text-slate-500">{{ sys.owner }}</td>
                <td class="px-4 py-3.5">
                  <span class="text-xs font-bold px-2.5 py-1 rounded-full"
                        [style]="'background:' + deptColor(sys.departmentId) + '18; color:' + deptColor(sys.departmentId)">
                    {{ deptShort(sys.departmentId) }}
                  </span>
                </td>
                <td class="px-5 py-3.5 text-right">
                  <span class="text-xs font-black" [style]="taskCount(sys.id) > 0 ? 'color:#6366f1' : 'color:#cbd5e1'">
                    {{ taskCount(sys.id) }}
                  </span>
                </td>
                <td class="px-5 py-3.5 text-right">
                  <span class="text-xs font-black" [style]="activeCount(sys.id) > 0 ? 'color:#f97316' : 'color:#cbd5e1'">
                    {{ activeCount(sys.id) }}
                  </span>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="text-center py-16 text-slate-400">Систем олдсонгүй</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class SystemsComponent {
  data    = inject(DataService);
  taskSvc = inject(TaskService);
  router  = inject(Router);

  systems = SYSTEMS;
  depts   = DEPARTMENTS;
  search  = '';
  activeDept = signal('');

  filtered = computed(() => {
    const q = this.search.toLowerCase();
    const d = this.activeDept();
    return this.systems.filter(s => {
      if (d && s.departmentId !== d) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.code.toLowerCase().includes(q) && !s.owner.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  goToSystem(id: number) { this.router.navigate(['/systems', id]); }

  taskCount(id: number)   { return this.taskSvc.tasks().filter(t => t.systemId === id).length; }
  activeCount(id: number) { return this.taskSvc.tasks().filter(t => t.systemId === id && t.status === 'in_progress').length; }
  deptCount(id: string)   { return SYSTEMS.filter(s => s.departmentId === id).length; }
  deptColor(id: string)   { return DEPARTMENTS.find(d => d.id === id)?.color ?? '#6366f1'; }
  deptShort(id: string)   { return DEPARTMENTS.find(d => d.id === id)?.shortName ?? id; }
}
