import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { TaskAttachment, AttachmentType } from '../../../core/models';

const TYPE_META: Record<AttachmentType, { label: string; icon: string; color: string; bg: string }> = {
  figma:  { label: 'Figma',    color: '#f43f5e', bg: 'rgba(244,63,94,0.1)',   icon: 'M12 2C9.79 2 8 3.79 8 6s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 18c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm-4-9a4 4 0 10-4-4v.01A4 4 0 008 11zm0 0a4 4 0 000 8h.01A4 4 0 008 11z' },
  image:  { label: 'Зураг',   color: '#6366f1', bg: 'rgba(99,102,241,0.1)',  icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  pdf:    { label: 'PDF',      color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  doc:    { label: 'Word',     color: '#2563eb', bg: 'rgba(37,99,235,0.1)',   icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  excel:  { label: 'Excel',    color: '#16a34a', bg: 'rgba(22,163,74,0.1)',   icon: 'M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
  link:   { label: 'Холбоос', color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)',  icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
};

@Component({
  selector: 'app-task-detail',
  imports: [RouterLink, FormsModule],
  template: `
    @if (task()) {
      <div class="max-w-3xl mx-auto space-y-5 animate-fade-up">

        <!-- Breadcrumb -->
        <div class="flex items-center gap-2 text-sm">
          <a routerLink="/tasks" class="flex items-center gap-1.5 font-semibold text-slate-400 hover:text-indigo-600 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            Даалгаврууд
          </a>
          <svg class="w-3.5 h-3.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
          <span class="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg"
                style="background: rgba(99,102,241,0.1); color: #6366f1;">
            {{ task()!.id }}
          </span>
        </div>

        <!-- Header card -->
        <div class="card p-7">
          <div class="flex items-start justify-between gap-4 mb-5">
            <h2 class="text-xl font-black text-slate-900 leading-snug flex-1">{{ task()!.title }}</h2>
            <div class="flex gap-2 flex-shrink-0">
              <span class="badge" [class]="priorityBadge(task()!.priority)">{{ priorityLabel(task()!.priority) }}</span>
              <span class="badge" [class]="statusClass(task()!.status)">{{ statusLabel(task()!.status) }}</span>
            </div>
          </div>

          @if (task()!.description) {
            <p class="text-slate-600 text-sm leading-relaxed mb-6 p-4 rounded-xl"
               style="background: rgba(248,250,252,0.8);">
              {{ task()!.description }}
            </p>
          }

          <!-- Meta grid -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="rounded-xl p-4" style="background: rgba(99,102,241,0.06); border: 1px solid rgba(99,102,241,0.12);">
              <p class="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-2">Систем</p>
              <span class="text-xs font-mono font-black text-indigo-700">{{ data.getSystem(task()!.systemId)?.code }}</span>
            </div>
            <div class="rounded-xl p-4" style="background: rgba(248,250,252,0.8); border: 1px solid rgba(226,232,240,0.6);">
              <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Газар</p>
              <p class="text-xs font-bold text-slate-700">{{ data.getDepartment(task()!.departmentId)?.shortName }}</p>
            </div>
            <div class="rounded-xl p-4" style="background: rgba(248,250,252,0.8); border: 1px solid rgba(226,232,240,0.6);">
              <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Эхэлсэн</p>
              <p class="text-xs font-bold text-slate-700">{{ formatDate(task()!.createdAt) }}</p>
            </div>
            <div class="rounded-xl p-4"
                 [style]="isOverdue() ? 'background: rgba(239,68,68,0.07); border: 1px solid rgba(239,68,68,0.2)' : 'background: rgba(248,250,252,0.8); border: 1px solid rgba(226,232,240,0.6)'">
              <p class="text-[10px] font-bold uppercase tracking-widest mb-2"
                 [style.color]="isOverdue() ? '#ef4444' : '#94a3b8'">Дуусах</p>
              <p class="text-xs font-bold" [style.color]="isOverdue() ? '#ef4444' : '#334155'">
                {{ formatDate(task()!.dueDate) }}
                @if (isOverdue()) { <span class="ml-1">⚠️</span> }
              </p>
            </div>
          </div>
        </div>

        <!-- ── Attachments ── -->
        @if (task()!.attachments.length > 0) {
          <div class="card p-7">
            <div class="flex items-center justify-between mb-5">
              <h3 class="font-black text-slate-900 text-base">Хавсралтууд</h3>
              <span class="text-xs font-bold px-2.5 py-1 rounded-lg"
                    style="background: rgba(99,102,241,0.08); color: #6366f1;">
                {{ task()!.attachments.length }} файл
              </span>
            </div>

            <!-- Image grid -->
            @if (images().length > 0) {
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                @for (att of images(); track att.id) {
                  <div (click)="openLightbox(att)"
                       class="relative group rounded-xl overflow-hidden cursor-pointer aspect-video"
                       style="background: rgba(241,245,249,0.8); border: 1px solid rgba(226,232,240,0.6);">
                    <img [src]="att.url" [alt]="att.name"
                         class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                         loading="lazy" />
                    <!-- overlay -->
                    <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
                         style="background: rgba(15,23,42,0.55); backdrop-filter: blur(2px);">
                      <div class="flex flex-col items-center gap-1.5 text-white">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"/>
                        </svg>
                        <span class="text-[10px] font-bold">Томруулах</span>
                      </div>
                    </div>
                    <!-- name tag -->
                    <div class="absolute bottom-0 inset-x-0 px-2.5 py-1.5 text-[10px] font-semibold text-white truncate"
                         style="background: linear-gradient(0deg, rgba(0,0,0,0.7), transparent);">
                      {{ att.name }}
                    </div>
                  </div>
                }
              </div>
            }

            <!-- Figma + documents list -->
            @if (docs().length > 0) {
              <div class="space-y-2">
                @for (att of docs(); track att.id) {
                  <div class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:shadow-sm group"
                       [style]="'background: ' + typeMeta(att.type).bg + '; border: 1px solid ' + typeMeta(att.type).color + '22'">
                    <!-- icon -->
                    <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                         [style]="'background:' + typeMeta(att.type).color + '22'">
                      @if (att.type === 'figma') {
                        <!-- Figma F logo -->
                        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none">
                          <rect x="8" y="2" width="8" height="8" rx="2" [attr.fill]="typeMeta(att.type).color" opacity="0.9"/>
                          <rect x="8" y="10" width="8" height="8" rx="0" [attr.fill]="typeMeta(att.type).color" opacity="0.6"/>
                          <rect x="8" y="18" width="8" height="4" rx="2" [attr.fill]="typeMeta(att.type).color" opacity="0.4"/>
                          <circle cx="16" cy="14" r="4" [attr.fill]="typeMeta(att.type).color" opacity="0.8"/>
                        </svg>
                      } @else {
                        <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                             [style.color]="typeMeta(att.type).color">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="typeMeta(att.type).icon"/>
                        </svg>
                      }
                    </div>

                    <!-- info -->
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-semibold text-slate-800 truncate group-hover:text-slate-900">{{ att.name }}</p>
                      <div class="flex items-center gap-2 mt-0.5">
                        <span class="text-[10px] font-bold uppercase tracking-wider"
                              [style.color]="typeMeta(att.type).color">{{ typeMeta(att.type).label }}</span>
                        @if (att.size) {
                          <span class="text-[10px] text-slate-400">· {{ att.size }}</span>
                        }
                        <span class="text-[10px] text-slate-400">· {{ uploaderName(att.uploadedBy) }}</span>
                        <span class="text-[10px] text-slate-400">· {{ formatDate(att.uploadedAt) }}</span>
                      </div>
                    </div>

                    <!-- action -->
                    @if (att.type === 'figma') {
                      <a [href]="att.url" target="_blank"
                         class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:opacity-90 flex-shrink-0"
                         [style]="'background:' + typeMeta(att.type).color + '; color:#fff'">
                        Figma нээх
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                        </svg>
                      </a>
                    } @else {
                      <button class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all hover:scale-110"
                              [style]="'background:' + typeMeta(att.type).color + '15; color:' + typeMeta(att.type).color">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                        </svg>
                      </button>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- Workflow -->
        <div class="card p-7">
          <h3 class="font-black text-slate-900 text-base mb-6">Ажлын урсгал</h3>

          <div class="space-y-2">
            @for (step of task()!.workflow; track step.stepId; let i = $index) {
              <div class="flex gap-4 items-stretch">
                <!-- Timeline -->
                <div class="flex flex-col items-center w-8 flex-shrink-0">
                  <div class="w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 transition-all"
                       [style]="stepIndicatorStyle(step.status)">
                    @if (step.status === 'done') {
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
                      </svg>
                    } @else if (step.status === 'in_progress') {
                      <div class="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></div>
                    } @else if (step.status === 'returned') {
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/>
                      </svg>
                    } @else {
                      <span style="color: rgba(148,163,184,0.8)">{{ i + 1 }}</span>
                    }
                  </div>
                  @if (i < task()!.workflow.length - 1) {
                    <div class="w-0.5 flex-1 mt-1 rounded-full"
                         [style.background]="step.status === 'done' ? 'linear-gradient(180deg, #10b981, #6ee7b7)' : 'rgba(226,232,240,0.8)'"></div>
                  }
                </div>

                <!-- Step content -->
                <div class="flex-1 pb-4">
                  <div class="rounded-xl p-4 transition-all"
                       [style]="stepCardStyle(step.status)">
                    <div class="flex items-center justify-between mb-2">
                      <p class="text-sm font-bold text-slate-900">{{ step.role }}</p>
                      <span class="badge" [class]="stepBadgeClass(step.status)">{{ stepStatusLabel(step.status) }}</span>
                    </div>
                    <div class="flex items-center gap-3 text-xs text-slate-500">
                      <span class="flex items-center gap-1.5">
                        <div class="w-4 h-4 rounded flex items-center justify-center text-white text-[8px] font-bold"
                             [style]="'background:' + data.getAvatarColor(step.assigneeId)">
                          {{ data.getInitials(data.getEmployee(step.assigneeId)?.name ?? '') }}
                        </div>
                        {{ data.getEmployee(step.assigneeId)?.name ?? step.assigneeId }}
                      </span>
                      <span>·</span>
                      <span>{{ step.allocatedHours }}ц төлөвлөгдсөн</span>
                      @if (step.spentHours) { <span>·</span><span class="font-semibold text-indigo-600">{{ step.spentHours }}ц зарцуулсан</span> }
                    </div>
                    @if (step.comment) {
                      <p class="mt-2.5 text-xs text-slate-600 italic px-3 py-2 rounded-lg"
                         style="background: rgba(248,250,252,0.9);">
                        "{{ step.comment }}"
                      </p>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Action panel -->
        @if (isCurrentAssignee() && task()!.status !== 'done') {
          <div class="card p-7" style="border: 1px solid rgba(99,102,241,0.25); box-shadow: 0 4px 24px rgba(99,102,241,0.1);">
            <div class="flex items-center gap-3 mb-5">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                   style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
              </div>
              <div>
                <h3 class="font-black text-slate-900">Таны алхам</h3>
                <p class="text-xs text-slate-500 mt-0.5">
                  <strong class="text-indigo-600">{{ currentStep()?.role }}</strong> алхамыг гүйцэтгэж байна
                </p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4 mb-5">
              <div>
                <label class="label">Зарцуулсан цаг</label>
                <input [(ngModel)]="actionHours" type="number" min="0" placeholder="0" class="input" />
              </div>
              <div>
                <label class="label">Сэтгэгдэл</label>
                <input [(ngModel)]="actionComment" placeholder="Нэмэлт тайлбар..." class="input" />
              </div>
            </div>

            <div class="flex gap-3">
              <button (click)="advance()" class="btn-primary flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                Дараагийн алхам
              </button>
              @if (task()!.currentStepIndex > 0) {
                <button (click)="returnStep()" class="btn-danger flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/>
                  </svg>
                  Буцаах
                </button>
              }
            </div>
          </div>
        }
      </div>

      <!-- ── Lightbox ── -->
      @if (lightbox()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-up"
             style="background: rgba(7,7,26,0.92); backdrop-filter: blur(16px);"
             (click)="closeLightbox()">
          <div class="relative max-w-4xl w-full" (click)="$event.stopPropagation()">
            <!-- nav prev -->
            @if (lightboxIdx() > 0) {
              <button (click)="lightboxNav(-1)"
                class="absolute -left-14 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:scale-110"
                style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15);">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
            }
            <!-- image -->
            <img [src]="lightbox()!.url" [alt]="lightbox()!.name"
                 class="w-full rounded-2xl shadow-2xl" style="max-height: 80vh; object-fit: contain;" />
            <!-- caption -->
            <div class="mt-3 flex items-center justify-between">
              <p class="text-white text-sm font-semibold">{{ lightbox()!.name }}</p>
              <p class="text-slate-400 text-xs">{{ lightboxIdx() + 1 }} / {{ images().length }}</p>
            </div>
            <!-- close -->
            <button (click)="closeLightbox()"
              class="absolute -top-12 right-0 w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:scale-110"
              style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15);">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
            <!-- nav next -->
            @if (lightboxIdx() < images().length - 1) {
              <button (click)="lightboxNav(1)"
                class="absolute -right-14 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:scale-110"
                style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15);">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </button>
            }
          </div>
        </div>
      }

    } @else {
      <div class="flex flex-col items-center justify-center py-32 text-slate-400">
        <svg class="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <p class="text-lg font-bold mb-2">Даалгавар олдсонгүй</p>
        <a routerLink="/tasks" class="text-indigo-600 text-sm font-semibold hover:text-indigo-700 transition-colors">← Буцах</a>
      </div>
    }
  `,
})
export class TaskDetailComponent implements OnInit {
  taskSvc = inject(TaskService);
  data    = inject(DataService);
  auth    = inject(AuthService);
  route   = inject(ActivatedRoute);

  taskId  = signal('');
  task    = computed(() => this.taskSvc.getTask(this.taskId()));
  currentStep       = computed(() => { const t = this.task(); return t ? t.workflow[t.currentStepIndex] : null; });
  isCurrentAssignee = computed(() => this.currentStep()?.assigneeId === this.auth.currentUser()?.id);
  isOverdue         = computed(() => this.task() ? new Date(this.task()!.dueDate) < new Date() : false);

  images = computed(() => (this.task()?.attachments ?? []).filter(a => a.type === 'image'));
  docs   = computed(() => (this.task()?.attachments ?? []).filter(a => a.type !== 'image'));

  lightbox    = signal<TaskAttachment | null>(null);
  lightboxIdx = signal(0);

  actionComment = '';
  actionHours   = 0;

  ngOnInit() { this.taskId.set(this.route.snapshot.paramMap.get('id') ?? ''); }

  advance() {
    this.taskSvc.advanceStep(this.taskId(), this.actionComment || undefined, this.actionHours || undefined);
    this.actionComment = ''; this.actionHours = 0;
  }

  returnStep() {
    if (!this.actionComment.trim()) { alert('Буцаахын тулд тайлбар оруулна уу'); return; }
    this.taskSvc.returnStep(this.taskId(), this.actionComment);
    this.actionComment = '';
  }

  openLightbox(att: TaskAttachment) {
    const idx = this.images().indexOf(att);
    this.lightboxIdx.set(idx);
    this.lightbox.set(att);
  }
  closeLightbox() { this.lightbox.set(null); }
  lightboxNav(dir: -1 | 1) {
    const imgs = this.images();
    const next = Math.max(0, Math.min(imgs.length - 1, this.lightboxIdx() + dir));
    this.lightboxIdx.set(next);
    this.lightbox.set(imgs[next]);
  }

  typeMeta(t: AttachmentType) { return TYPE_META[t] ?? TYPE_META.link; }
  uploaderName(id: string) { return this.data.getEmployee(id)?.name ?? '—'; }
  formatDate(d: Date) { return new Date(d).toLocaleDateString('mn-MN'); }

  stepIndicatorStyle(s: string) {
    return { done: 'background: linear-gradient(135deg, #10b981, #14b8a6); color: #fff; box-shadow: 0 4px 12px rgba(16,185,129,0.4)', in_progress: 'background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; box-shadow: 0 4px 16px rgba(99,102,241,0.5)', returned: 'background: linear-gradient(135deg, #f97316, #ef4444); color: #fff; box-shadow: 0 4px 12px rgba(249,115,22,0.4)', pending: 'background: rgba(241,245,249,0.9); color: #94a3b8; border: 1px solid rgba(226,232,240,0.8)', skipped: 'background: rgba(241,245,249,0.5); color: #cbd5e1' }[s] ?? 'background: rgba(241,245,249,0.9);';
  }
  stepCardStyle(s: string) {
    return { done: 'background: rgba(16,185,129,0.05); border: 1px solid rgba(16,185,129,0.15)', in_progress: 'background: rgba(99,102,241,0.05); border: 1px solid rgba(99,102,241,0.2); box-shadow: 0 2px 12px rgba(99,102,241,0.08)', returned: 'background: rgba(249,115,22,0.05); border: 1px solid rgba(249,115,22,0.15)', pending: 'background: rgba(248,250,252,0.7); border: 1px solid rgba(226,232,240,0.6)' }[s] ?? 'background: rgba(248,250,252,0.7);';
  }
  stepBadgeClass(s: string) { return { done: 'bg-emerald-100 text-emerald-700', in_progress: 'bg-indigo-100 text-indigo-700', returned: 'bg-orange-100 text-orange-700', pending: 'bg-slate-100 text-slate-500' }[s] ?? 'bg-slate-100 text-slate-500'; }
  stepStatusLabel(s: string) { return { done: 'Дууссан', in_progress: 'Явагдаж байна', returned: 'Буцаасан', pending: 'Хүлээж байна', skipped: 'Алгасан' }[s] ?? s; }
  priorityBadge(p: string) { return { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-amber-100 text-amber-700', low: 'bg-slate-100 text-slate-500' }[p] ?? 'bg-slate-100 text-slate-500'; }
  priorityLabel(p: string) { return { critical: 'Яаралтай', high: 'Өндөр', medium: 'Дунд', low: 'Бага' }[p] ?? p; }
  statusClass(s: string) { const m: Record<string,string> = { new: 'bg-slate-100 text-slate-600', in_progress: 'bg-indigo-100 text-indigo-700', review: 'bg-violet-100 text-violet-700', done: 'bg-emerald-100 text-emerald-700', blocked: 'bg-red-100 text-red-700', returned: 'bg-orange-100 text-orange-700' }; return m[s] ?? 'bg-slate-100 text-slate-600'; }
  statusLabel(s: string) { const m: Record<string,string> = { new: 'Шинэ', in_progress: 'Явагдаж байна', review: 'Хянаж байна', done: 'Дууссан', blocked: 'Хориглогдсон', returned: 'Буцаасан' }; return m[s] ?? s; }
}
