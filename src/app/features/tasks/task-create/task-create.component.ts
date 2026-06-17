import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { SYSTEMS } from '../../../core/data/systems.data';
import { EMPLOYEES } from '../../../core/data/employees.data';
import { DepartmentType, JobCategory, Priority, Role, WorkflowStep } from '../../../core/models';

const WORKFLOW_ROLES: Role[] = ['Шинжээч', 'Ахлах хөгжүүлэгч', 'Хөгжүүлэгч', 'Тестер'];
const ALLOC_HOURS = [8, 16, 24, 40];

function uuid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function pickOne<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

@Component({
  selector: 'app-task-create',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center gap-3">
        <a routerLink="/tasks" class="text-slate-400 hover:text-slate-700 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </a>
        <h2 class="text-xl font-bold text-slate-900">Шинэ даалгавар</h2>
      </div>

      <div class="card p-6 space-y-5">
        <!-- Title -->
        <div>
          <label class="label">Гарчиг *</label>
          <input [(ngModel)]="form.title" placeholder="Даалгаврын гарчиг..." class="input" />
        </div>

        <!-- Description -->
        <div>
          <label class="label">Тайлбар</label>
          <textarea [(ngModel)]="form.description" rows="4"
            placeholder="Дэлгэрэнгүй тайлбар..." class="input resize-none"></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <!-- System -->
          <div>
            <label class="label">Систем *</label>
            <select [(ngModel)]="form.systemId" class="input">
              <option value="">Сонгох...</option>
              @for (s of systems; track s.id) {
                <option [value]="s.id">{{ s.code }} — {{ s.name }}</option>
              }
            </select>
          </div>

          <!-- Priority -->
          <div>
            <label class="label">Ач холбогдол *</label>
            <select [(ngModel)]="form.priority" class="input">
              <option value="low">Бага</option>
              <option value="medium">Дунд</option>
              <option value="high">Өндөр</option>
              <option value="critical">Яаралтай</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <!-- Department -->
          <div>
            <label class="label">Хөгжүүлэлтийн газар *</label>
            <select [(ngModel)]="form.departmentId" class="input">
              <option value="dev1">ХГ-1 — Хөгжүүлэлтийн газар 1</option>
              <option value="dev2">ХГ-2 — Хөгжүүлэлтийн газар 2</option>
            </select>
          </div>

          <!-- Due date -->
          <div>
            <label class="label">Дуусах огноо *</label>
            <input [(ngModel)]="form.dueDate" type="date" class="input" [min]="today" />
          </div>
        </div>

        @if (error()) {
          <p class="text-red-500 text-sm">{{ error() }}</p>
        }

        <div class="flex gap-3 pt-2">
          <button (click)="submit()" class="btn-primary flex items-center gap-2" [disabled]="submitting()">
            @if (submitting()) {
              <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            }
            Хадгалах
          </button>
          <a routerLink="/tasks" class="btn-secondary">Цуцлах</a>
        </div>
      </div>
    </div>
  `,
})
export class TaskCreateComponent {
  taskSvc = inject(TaskService);
  data = inject(DataService);
  auth = inject(AuthService);
  router = inject(Router);

  systems = SYSTEMS;
  today = new Date().toISOString().split('T')[0];

  form = {
    title: '',
    description: '',
    systemId: '' as unknown as number,
    priority: 'medium' as Priority,
    departmentId: (this.auth.currentUser()?.departmentId === 'dev2' ? 'dev2' : 'dev1') as DepartmentType,
    dueDate: '',
  };

  error = signal('');
  submitting = signal(false);

  submit() {
    if (!this.form.title.trim()) { this.error.set('Гарчиг оруулна уу'); return; }
    if (!this.form.systemId) { this.error.set('Систем сонгоно уу'); return; }
    if (!this.form.dueDate) { this.error.set('Дуусах огноо оруулна уу'); return; }

    this.error.set('');
    this.submitting.set(true);

    const deptEmps = EMPLOYEES.filter(e => e.departmentId === this.form.departmentId);
    const workflow: WorkflowStep[] = WORKFLOW_ROLES.map((role, idx) => {
      const candidates = deptEmps.filter(e => e.role === role);
      return {
        stepId: uuid(),
        role,
        assigneeId: candidates.length ? pickOne(candidates).id : '',
        status: idx === 0 ? 'in_progress' : 'pending',
        allocatedHours: ALLOC_HOURS[idx],
        startedAt: idx === 0 ? new Date() : undefined,
      };
    });

    const task = this.taskSvc.createTask({
      title: this.form.title.trim(),
      description: this.form.description.trim(),
      systemId: Number(this.form.systemId),
      departmentId: this.form.departmentId,
      jobCategory: 'development' as JobCategory,
      createdBy: this.auth.currentUser()?.id ?? '',
      dueDate: new Date(this.form.dueDate),
      status: 'in_progress',
      priority: this.form.priority,
      workflow,
      currentStepIndex: 0,
      tags: [],
      attachments: [],
    });

    this.submitting.set(false);
    this.router.navigate(['/tasks', task.id]);
  }
}
