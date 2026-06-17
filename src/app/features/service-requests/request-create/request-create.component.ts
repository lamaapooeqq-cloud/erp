import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ServiceRequestService } from '../../../core/services/service-request.service';
import { AuthService } from '../../../core/services/auth.service';
import { Priority, ServiceRequestType } from '../../../core/models';

@Component({
  selector: 'app-request-create',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center gap-3">
        <a routerLink="/requests" class="text-slate-400 hover:text-slate-700 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </a>
        <h2 class="text-xl font-bold text-slate-900">Шинэ дэд бүтцийн хүсэлт</h2>
      </div>

      <div class="card p-6 space-y-5">
        <div>
          <label class="label">Гарчиг *</label>
          <input [(ngModel)]="form.title" placeholder="Хүсэлтийн товч гарчиг..." class="input" />
        </div>

        <div>
          <label class="label">Дэлгэрэнгүй тайлбар *</label>
          <textarea [(ngModel)]="form.description" rows="4"
            placeholder="Яг юу хэрэгтэй байгааг тайлбарлана уу..." class="input resize-none"></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Хүсэлтийн төрөл *</label>
            <select [(ngModel)]="form.requestType" class="input">
              <option value="db_change">Өгөгдлийн сангийн өөрчлөлт</option>
              <option value="server">Серверийн нөөц</option>
              <option value="network">Сүлжээний тохиргоо</option>
              <option value="access">Хандалтын эрх</option>
              <option value="monitoring">Хяналтын тохиргоо</option>
              <option value="other">Бусад</option>
            </select>
          </div>
          <div>
            <label class="label">Яаралтай байдал *</label>
            <select [(ngModel)]="form.priority" class="input">
              <option value="low">Бага — хэд хоногт болно</option>
              <option value="medium">Дунд — энэ долоо хоногт</option>
              <option value="high">Өндөр — нэн даруй</option>
              <option value="critical">Яаралтай — системд нөлөөтэй</option>
            </select>
          </div>
        </div>

        <div class="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
          <p class="font-medium mb-1">Мэдэгдэл</p>
          <p>Хүсэлтийг Дэд бүтцийн газрын мэргэжилтнүүд хүлээн авч, боловсруулна. Яаралтай тохиолдолд шууд холбогдоно уу.</p>
        </div>

        @if (error()) {
          <p class="text-red-500 text-sm">{{ error() }}</p>
        }

        <div class="flex gap-3 pt-2">
          <button (click)="submit()" class="btn-primary" [disabled]="submitting()">
            Илгээх
          </button>
          <a routerLink="/requests" class="btn-secondary">Цуцлах</a>
        </div>
      </div>
    </div>
  `,
})
export class RequestCreateComponent {
  srSvc = inject(ServiceRequestService);
  auth = inject(AuthService);
  router = inject(Router);

  form = {
    title: '',
    description: '',
    requestType: 'server' as ServiceRequestType,
    priority: 'medium' as Priority,
  };

  error = signal('');
  submitting = signal(false);

  submit() {
    if (!this.form.title.trim()) { this.error.set('Гарчиг оруулна уу'); return; }
    if (!this.form.description.trim()) { this.error.set('Тайлбар оруулна уу'); return; }
    const user = this.auth.currentUser();
    if (!user) { this.error.set('Нэвтрэх шаардлагатай'); return; }

    this.submitting.set(true);
    this.srSvc.create({
      title: this.form.title.trim(),
      description: this.form.description.trim(),
      requestType: this.form.requestType,
      priority: this.form.priority,
      requestedBy: user.id,
      fromDepartmentId: user.departmentId,
    });
    this.submitting.set(false);
    this.router.navigate(['/requests']);
  }
}
