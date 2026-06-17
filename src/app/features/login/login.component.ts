import { Component, signal, inject, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { EMPLOYEES } from '../../core/data/employees.data';
import { DEPARTMENTS } from '../../core/data/departments.data';
import { Employee } from '../../core/models';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="min-h-screen flex overflow-hidden relative" style="background: #07071a;">

      <!-- ── Animated background orbs ── -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute w-[600px] h-[600px] rounded-full blur-[120px] animate-float-a"
             style="background: radial-gradient(circle, rgba(99,102,241,0.4) 0%, rgba(99,102,241,0.1) 60%, transparent 100%); top: -15%; left: -10%;"></div>
        <div class="absolute w-[500px] h-[500px] rounded-full blur-[100px] animate-float-b"
             style="background: radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(139,92,246,0.08) 60%, transparent 100%); bottom: -20%; right: -5%;"></div>
        <div class="absolute w-[350px] h-[350px] rounded-full blur-[80px] animate-float-c"
             style="background: radial-gradient(circle, rgba(14,165,233,0.25) 0%, transparent 70%); top: 50%; left: 45%;"></div>

        <!-- grid overlay -->
        <div class="absolute inset-0 opacity-[0.03]"
             style="background-image: linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px); background-size: 48px 48px;"></div>
      </div>

      <!-- ── Left branding panel ── -->
      <div class="hidden lg:flex w-1/2 flex-col items-start justify-center px-20 relative z-10">
        <!-- Logo -->
        <div class="w-16 h-16 rounded-3xl flex items-center justify-center mb-8 animate-glow"
             style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
          <svg class="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/>
          </svg>
        </div>

        <h1 class="text-6xl font-black leading-none mb-4" style="color: #fff; letter-spacing: -2px;">
          ITC<br/>
          <span style="background: linear-gradient(135deg, #6366f1, #a78bfa, #38bdf8);
                        -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
            ERP
          </span>
        </h1>
        <p class="text-xl mb-10" style="color: rgba(148,163,184,0.9);">
          Мэдээллийн технологийн төвийн<br/>дотоод удирдлагын систем
        </p>

        <!-- Dept chips -->
        <div class="flex flex-wrap gap-3">
          @for (dept of departments; track dept.id) {
            <div class="flex items-center gap-2 px-4 py-2 rounded-full"
                 style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);">
              <div class="w-2 h-2 rounded-full flex-shrink-0" [style.background]="dept.color"></div>
              <span class="text-xs font-medium" style="color: rgba(203,213,225,0.85);">{{ dept.shortName }}</span>
            </div>
          }
        </div>

        <!-- Stats row -->
        <div class="flex gap-8 mt-12 pt-8 border-t border-white/10">
          <div>
            <p class="text-3xl font-black text-white">79</p>
            <p class="text-xs mt-1" style="color: rgba(148,163,184,0.7);">Ажилтан</p>
          </div>
          <div>
            <p class="text-3xl font-black text-white">32</p>
            <p class="text-xs mt-1" style="color: rgba(148,163,184,0.7);">Систем</p>
          </div>
          <div>
            <p class="text-3xl font-black text-white">5</p>
            <p class="text-xs mt-1" style="color: rgba(148,163,184,0.7);">Газар</p>
          </div>
        </div>
      </div>

      <!-- ── Right login card ── -->
      <div class="flex-1 flex items-center justify-center p-6 relative z-10">
        <div class="w-full max-w-sm animate-fade-up">

          <!-- Glass card -->
          <div class="rounded-3xl p-7"
               style="background: rgba(255,255,255,0.04); backdrop-filter: blur(48px);
                      border: 1px solid rgba(255,255,255,0.1);
                      box-shadow: 0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08);">

            <!-- Card header -->
            <div class="mb-6">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center mb-5 lg:hidden"
                   style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-white">Нэвтрэх</h2>
              <p class="text-sm mt-1" style="color: rgba(148,163,184,0.7);">Ажилтнаа сонгоно уу</p>
            </div>

            <!-- Search -->
            <div class="relative mb-3">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                   style="color: rgba(148,163,184,0.6)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
              </svg>
              <input [(ngModel)]="searchText"
                placeholder="Нэр, албан тушаалаар хайх..."
                class="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm transition-all"
                style="background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
                       color: rgba(255,255,255,0.9); outline: none;"
                onfocus="this.style.borderColor='rgba(99,102,241,0.6)'; this.style.boxShadow='0 0 0 3px rgba(99,102,241,0.15)'"
                onblur="this.style.borderColor='rgba(255,255,255,0.1)'; this.style.boxShadow=''"
              />
            </div>

            <!-- Employee list -->
            <div class="rounded-2xl overflow-hidden mb-4 max-h-56 overflow-y-auto"
                 style="border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03);">
              @for (emp of filtered(); track emp.id) {
                <button (click)="selectEmployee(emp)"
                  class="w-full flex items-center gap-3 px-4 py-3 text-left transition-all border-b"
                  style="border-color: rgba(255,255,255,0.06);"
                  [style.background]="selectedId() === emp.id ? 'rgba(99,102,241,0.2)' : ''"
                  onmouseenter="if(!this.classList.contains('sel')) this.style.background='rgba(255,255,255,0.06)'"
                  onmouseleave="if(!this.classList.contains('sel')) this.style.background=''">
                  <div class="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                       [style]="'background: linear-gradient(135deg,' + data.getAvatarColor(emp.id) + ', ' + data.getAvatarColor(emp.id) + 'aa)'">
                    {{ data.getInitials(emp.name) }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold truncate"
                       [style.color]="selectedId() === emp.id ? '#a5b4fc' : 'rgba(255,255,255,0.9)'">
                      {{ emp.name }}
                    </p>
                    <p class="text-xs truncate" style="color: rgba(148,163,184,0.7);">{{ emp.role }}</p>
                  </div>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                        [style]="'background:' + getDeptColor(emp.departmentId) + '22; color:' + getDeptColor(emp.departmentId)">
                    {{ getDeptShort(emp.departmentId) }}
                  </span>
                </button>
              } @empty {
                <p class="text-center py-8 text-sm" style="color: rgba(148,163,184,0.5);">Олдсонгүй</p>
              }
            </div>

            @if (error()) {
              <p class="text-red-400 text-xs mb-3 flex items-center gap-1.5">
                <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>
                {{ error() }}
              </p>
            }

            <button (click)="login()" [disabled]="!selectedId()"
              class="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm text-white transition-all"
              style="background: linear-gradient(135deg, #6366f1, #8b5cf6);"
              [style.opacity]="selectedId() ? '1' : '0.5'"
              [style.boxShadow]="selectedId() ? '0 6px 24px rgba(99,102,241,0.5)' : 'none'">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
              </svg>
              Нэвтрэх
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  auth = inject(AuthService);
  router = inject(Router);
  data = inject(DataService);

  searchText = '';
  selectedId = signal('');
  error = signal('');
  departments = DEPARTMENTS;

  filtered = computed(() => {
    const q = this.searchText.toLowerCase();
    if (!q) return EMPLOYEES.slice(0, 18);
    return EMPLOYEES.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q)
    ).slice(0, 18);
  });

  selectEmployee(emp: Employee) {
    this.selectedId.set(emp.id);
    this.error.set('');
  }

  getDeptColor(id: string) { return DEPARTMENTS.find(d => d.id === id)?.color ?? '#6366f1'; }
  getDeptShort(id: string) { return DEPARTMENTS.find(d => d.id === id)?.shortName ?? id; }

  login() {
    if (!this.selectedId()) { this.error.set('Ажилтан сонгоно уу'); return; }
    if (this.auth.login(this.selectedId())) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set('Нэвтрэх боломжгүй');
    }
  }
}
