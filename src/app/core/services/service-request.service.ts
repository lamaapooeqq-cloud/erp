import { Injectable, signal, computed } from '@angular/core';
import { ServiceRequest, ServiceRequestType, ServiceRequestStatus, Priority, DepartmentType } from '../models';

function uuid(): string { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function randomPast(days: number): Date {
  const d = new Date(); d.setDate(d.getDate() - Math.floor(Math.random() * days)); return d;
}

const SEED: ServiceRequest[] = [
  {
    id: 'sr-001', title: 'EBARIMT өгөгдлийн сан засвар', priority: 'high',
    description: 'Production DB дээр хуучин бичлэгүүдийг архивлах шаардлагатай байна.',
    requestType: 'db_change', requestedBy: 'emp001', fromDepartmentId: 'dev1',
    status: 'in_progress', assignedTo: 'emp070', createdAt: randomPast(5),
    comments: [{ authorId: 'emp070', text: 'Судалж байна, маргааш хариу өгнө.', createdAt: randomPast(3) }],
  },
  {
    id: 'sr-002', title: 'TAIS серверийн нэмэлт нөөц хүсэлт', priority: 'critical',
    description: 'Татварын улирлын ачааллаас болж сервер удааширч байна. RAM нэмэх шаардлагатай.',
    requestType: 'server', requestedBy: 'emp006', fromDepartmentId: 'dev1',
    status: 'pending', createdAt: randomPast(2), comments: [],
  },
  {
    id: 'sr-003', title: 'LICENSE системийн хандалтын эрх', priority: 'medium',
    description: 'Шинэ хөгжүүлэгчдэд staging орчны эрх нээх хэрэгтэй.',
    requestType: 'access', requestedBy: 'emp039', fromDepartmentId: 'dev2',
    status: 'done', assignedTo: 'emp071', createdAt: randomPast(10), resolvedAt: randomPast(7),
    comments: [{ authorId: 'emp071', text: 'Эрх нээгдлээ.', createdAt: randomPast(7) }],
  },
  {
    id: 'sr-004', title: 'VACCINE сүлжээний тохиргоо', priority: 'high',
    description: 'ХӨСҮТ-ийн сервертэй VPN холболт тогтоох шаардлагатай.',
    requestType: 'network', requestedBy: 'emp010', fromDepartmentId: 'dev2',
    status: 'pending', createdAt: randomPast(1), comments: [],
  },
  {
    id: 'sr-005', title: 'MONITORING хяналтын тохиргоо', priority: 'low',
    description: 'Шинэ микросервисийн хяналтыг нэгдсэн порталд нэмэх.',
    requestType: 'monitoring', requestedBy: 'emp002', fromDepartmentId: 'dev2',
    status: 'in_progress', assignedTo: 'emp068', createdAt: randomPast(4),
    comments: [{ authorId: 'emp068', text: 'Prometheus config шинэчилж байна.', createdAt: randomPast(2) }],
  },
];

@Injectable({ providedIn: 'root' })
export class ServiceRequestService {
  private _requests = signal<ServiceRequest[]>(SEED);

  requests = this._requests.asReadonly();

  getByDept(deptId: string) {
    return computed(() => this._requests().filter(r => r.fromDepartmentId === deptId));
  }

  getInfraQueue() {
    return computed(() => this._requests().filter(r => r.status !== 'done' && r.status !== 'rejected'));
  }

  get(id: string): ServiceRequest | undefined {
    return this._requests().find(r => r.id === id);
  }

  create(data: {
    title: string; description: string; requestType: ServiceRequestType;
    requestedBy: string; fromDepartmentId: DepartmentType; priority: Priority;
  }): ServiceRequest {
    const req: ServiceRequest = { ...data, id: `sr-${uuid()}`, status: 'pending', createdAt: new Date(), comments: [] };
    this._requests.update(rs => [req, ...rs]);
    return req;
  }

  assign(id: string, assigneeId: string): void {
    this._requests.update(rs => rs.map(r =>
      r.id === id ? { ...r, assignedTo: assigneeId, status: 'in_progress' } : r
    ));
  }

  updateStatus(id: string, status: ServiceRequestStatus): void {
    this._requests.update(rs => rs.map(r =>
      r.id === id ? { ...r, status, resolvedAt: status === 'done' ? new Date() : r.resolvedAt } : r
    ));
  }

  addComment(id: string, authorId: string, text: string): void {
    this._requests.update(rs => rs.map(r =>
      r.id === id
        ? { ...r, comments: [...r.comments, { authorId, text, createdAt: new Date() }] }
        : r
    ));
  }

  getStats() {
    return computed(() => ({
      total: this._requests().length,
      pending: this._requests().filter(r => r.status === 'pending').length,
      inProgress: this._requests().filter(r => r.status === 'in_progress').length,
      done: this._requests().filter(r => r.status === 'done').length,
    }));
  }
}
