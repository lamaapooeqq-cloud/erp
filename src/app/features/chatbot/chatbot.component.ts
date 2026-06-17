import { Component, inject, signal, computed, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { DataService } from '../../core/services/data.service';
import { ServiceRequestService } from '../../core/services/service-request.service';
import { EMPLOYEES } from '../../core/data/employees.data';
import { SYSTEMS } from '../../core/data/systems.data';
import { DEPARTMENTS } from '../../core/data/departments.data';

const API_KEY = ''; // paste your sk-ant-... key here

interface Message { role: 'user' | 'assistant'; text: string; time: string; }

const CAT_MN: Record<string, string> = {
  development: 'Хөгжүүлэлт', legal: 'Хуулийн', infrastructure: 'Дэд бүтэц',
  security: 'Аюулгүй байдал', project: 'Төсөл', accounting: 'Нягтлан',
};
const STATUS_MN: Record<string, string> = {
  new: 'Шинэ', in_progress: 'Явагдаж байна', review: 'Хянаж байна',
  done: 'Дууссан', blocked: 'Хориглогдсон', returned: 'Буцаасан',
};
const PRI_MN: Record<string, string> = {
  critical: 'Яаралтай', high: 'Өндөр', medium: 'Дунд', low: 'Бага',
};

@Component({
  selector: 'app-chatbot',
  imports: [FormsModule],
  template: `
<!-- Floating toggle -->
<button (click)="toggle()"
  class="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95"
  style="background: linear-gradient(135deg, #6366f1, #8b5cf6); box-shadow: 0 8px 32px rgba(99,102,241,0.5);">
  @if (open()) {
    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/>
    </svg>
  } @else {
    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
    </svg>
    @if (unread() > 0) {
      <span class="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-black text-white flex items-center justify-center"
            style="background:#ef4444;">{{ unread() }}</span>
    }
  }
</button>

<!-- Chat panel -->
@if (open()) {
<div class="fixed bottom-24 right-6 z-50 w-96 flex flex-col rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
     style="height: 540px; background: rgba(10,10,26,0.97); backdrop-filter: blur(24px); border: 1px solid rgba(99,102,241,0.25);">

  <!-- Header -->
  <div class="flex items-center gap-3 px-5 py-4 flex-shrink-0"
       style="background: linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1)); border-bottom: 1px solid rgba(255,255,255,0.06);">
    <div class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
         style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
      <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-2"/>
      </svg>
    </div>
    <div class="flex-1 min-w-0">
      <p class="text-sm font-bold text-white">ITC AI Туслах</p>
      <p class="text-[10px] text-indigo-300 font-medium">{{ contextSummary() }}</p>
    </div>
    <div class="w-2 h-2 rounded-full animate-pulse" style="background:#10b981;"></div>
  </div>

  <!-- Messages -->
  <div #scrollContainer class="flex-1 overflow-y-auto px-4 py-4 space-y-4"
       style="scrollbar-width: thin; scrollbar-color: rgba(99,102,241,0.3) transparent;">

    @if (messages().length === 0) {
      <div class="space-y-3">
        <p class="text-xs text-slate-500 text-center font-medium pt-2">Асуулт санал болгох</p>
        @for (s of suggestions; track s) {
          <button (click)="sendSuggestion(s)"
            class="w-full text-left px-4 py-3 rounded-xl text-xs text-slate-300 transition-all hover:text-white"
            style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);">
            {{ s }}
          </button>
        }
      </div>
    }

    @for (msg of messages(); track $index) {
      <div [class]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
        @if (msg.role === 'assistant') {
          <div class="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mr-2 mt-0.5"
               style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
            <svg class="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2a2 2 0 012 2v1a2 2 0 002 2h1a2 2 0 010 4h-1a2 2 0 00-2 2v1a2 2 0 01-4 0v-1a2 2 0 00-2-2H7a2 2 0 010-4h1a2 2 0 002-2V4a2 2 0 012-2z"/>
            </svg>
          </div>
        }
        <div class="max-w-[75%]">
          <div class="px-4 py-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap"
               [style]="msg.role === 'user'
                 ? 'background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff; border-radius: 18px 18px 4px 18px;'
                 : 'background: rgba(255,255,255,0.06); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.07); border-radius: 18px 18px 18px 4px;'">
            {{ msg.text }}
          </div>
          <p class="text-[9px] text-slate-600 mt-1" [class]="msg.role === 'user' ? 'text-right pr-1' : 'pl-1'">
            {{ msg.time }}
          </p>
        </div>
      </div>
    }

    @if (loading()) {
      <div class="flex justify-start">
        <div class="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mr-2"
             style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
          <svg class="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2a2 2 0 012 2v1a2 2 0 002 2h1a2 2 0 010 4h-1a2 2 0 00-2 2v1a2 2 0 01-4 0v-1a2 2 0 00-2-2H7a2 2 0 010-4h1a2 2 0 002-2V4a2 2 0 012-2z"/>
          </svg>
        </div>
        <div class="px-4 py-3 rounded-2xl flex items-center gap-1.5"
             style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.07);">
          <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style="animation-delay:0ms"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style="animation-delay:150ms"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style="animation-delay:300ms"></span>
        </div>
      </div>
    }

    @if (error()) {
      <div class="px-4 py-3 rounded-xl text-xs text-red-300"
           style="background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.2);">
        {{ error() }}
      </div>
    }
  </div>

  <!-- Input -->
  <div class="px-4 py-4 flex-shrink-0 flex gap-2 items-end"
       style="border-top: 1px solid rgba(255,255,255,0.06);">
    <textarea [(ngModel)]="input" rows="1"
      placeholder="Байгууллагын талаар асуух..."
      (keydown)="onKey($event)"
      class="flex-1 rounded-xl px-4 py-3 text-xs text-white resize-none outline-none transition-all leading-relaxed"
      style="background: rgba(255,255,255,0.06); border: 1px solid rgba(99,102,241,0.25); caret-color: #8b5cf6; max-height: 80px; scrollbar-width: none;"
      [disabled]="loading()">
    </textarea>
    <button (click)="send()" [disabled]="!input.trim() || loading()"
      class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
      style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
      <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
      </svg>
    </button>
  </div>
</div>
}
  `,
})
export class ChatbotComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollEl?: ElementRef<HTMLElement>;

  taskSvc = inject(TaskService);
  data    = inject(DataService);
  srSvc   = inject(ServiceRequestService);

  open    = signal(false);
  loading = signal(false);
  error   = signal('');
  input   = '';
  unread  = signal(0);
  messages = signal<Message[]>([]);

  suggestions = [
    'Одоо хэдэн ажил явагдаж байна?',
    'Хамгийн их ачаалалтай ажилтан хэн бэ?',
    'Хориглогдсон даалгаврууд юу вэ?',
    'Хуулийн газрын одоогийн ажлын жагсаалт',
    'EBARIMT системд ямар ажил байна?',
    'Нягтлан нарын ажлын тайлан',
  ];

  contextSummary = computed(() => {
    const t = this.taskSvc.tasks().length;
    const e = EMPLOYEES.length;
    const s = SYSTEMS.length;
    return `${t} ажил · ${e} ажилтан · ${s} систем`;
  });

  private shouldScroll = false;

  ngAfterViewChecked() {
    if (this.shouldScroll && this.scrollEl) {
      const el = this.scrollEl.nativeElement;
      el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  toggle() {
    this.open.update(v => !v);
    if (this.open()) { this.unread.set(0); this.shouldScroll = true; }
  }

  onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.send(); }
  }

  sendSuggestion(s: string) { this.input = s; this.send(); }

  async send() {
    const text = this.input.trim();
    if (!text || this.loading()) return;
    this.input = '';
    this.error.set('');

    const now = new Date().toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });
    this.messages.update(m => [...m, { role: 'user', text, time: now }]);
    this.loading.set(true);
    this.shouldScroll = true;

    try {
      const reply = await this.callClaude(text);
      const replyTime = new Date().toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });
      this.messages.update(m => [...m, { role: 'assistant', text: reply, time: replyTime }]);
      if (!this.open()) this.unread.update(n => n + 1);
    } catch (err: any) {
      this.error.set(err?.message ?? 'Алдаа гарлаа.');
    } finally {
      this.loading.set(false);
      this.shouldScroll = true;
    }
  }

  private buildContext(): string {
    const tasks = this.taskSvc.tasks();
    const requests = this.srSvc.requests();

    const deptLines = DEPARTMENTS.map(d => `  ${d.shortName} (${d.id}): ${d.name}`).join('\n');
    const empLines = EMPLOYEES.map(e => {
      const dept = DEPARTMENTS.find(d => d.id === e.departmentId)?.shortName ?? e.departmentId;
      return `  [${e.id}] ${e.name} — ${e.role} @ ${dept}`;
    }).join('\n');
    const sysLines = SYSTEMS.slice(0, 30).map(s => {
      const dept = DEPARTMENTS.find(d => d.id === s.departmentId)?.shortName ?? s.departmentId;
      const count = tasks.filter(t => t.systemId === s.id).length;
      return `  [${s.id}] ${s.code}: ${s.name} (${s.owner}) — ${dept} — ${count} ажил`;
    }).join('\n');
    const taskLines = tasks.map(t => {
      const sys = SYSTEMS.find(s => s.id === t.systemId)?.code ?? String(t.systemId);
      const assignee = EMPLOYEES.find(e => e.id === t.workflow[t.currentStepIndex]?.assigneeId)?.name ?? '—';
      const step = t.workflow[t.currentStepIndex]?.role ?? '—';
      return `  [${t.id}] "${t.title}" | ${sys} | ${CAT_MN[t.jobCategory] ?? t.jobCategory} | ${STATUS_MN[t.status] ?? t.status} | ${PRI_MN[t.priority] ?? t.priority} | ${step} → ${assignee}`;
    }).join('\n');
    const srLines = requests.slice(0, 20).map(r => {
      const requester = EMPLOYEES.find(e => e.id === r.requestedBy)?.name ?? '—';
      return `  "${r.title}" | ${r.requestType} | ${r.status} | ${requester}`;
    }).join('\n');

    return `БАЙГУУЛЛАГЫН ИЛ ТОД МЭДЭЭЛЭЛ — ITC\n\n== ГАЗРУУД ==\n${deptLines}\n\n== АЖИЛТНУУД ==\n${empLines}\n\n== СИСТЕМҮҮД ==\n${sysLines}\n\n== ДААЛГАВРУУД ==\n${taskLines}\n\n== ДЭД БҮТЦИЙН ХҮСЭЛТҮҮД ==\n${srLines}`;
  }

  private async callClaude(userMessage: string): Promise<string> {
    const history = this.messages().slice(-10).map(m => ({ role: m.role, content: m.text }));

    const body = {
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: `Та ITC компанийн ERP системийн AI туслах юм. Байгууллагын бүх мэдээллийг мэддэг бөгөөд ажилтнуудын асуултанд монгол хэлээр хариулна. Тодорхой, товч, мэдээлэл баялаг хариулт өгнө.\n\n${this.buildContext()}`,
      messages: [...history.slice(0, -1), { role: 'user', content: userMessage }],
    };

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as any)?.error?.message ?? `HTTP ${res.status}`);
    }

    const data = await res.json();
    return (data as any).content?.[0]?.text ?? '(хоосон хариу)';
  }
}
