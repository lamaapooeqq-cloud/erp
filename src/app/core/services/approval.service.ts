import { Injectable, signal, computed } from '@angular/core';
import { ApprovalDocument, ApprovalDocType, ApprovalStatus, ApprovalStep } from '../models';
import { EMPLOYEES } from '../data/employees.data';

function h(s: string): number {
  let v = 0; for (let i = 0; i < s.length; i++) v = (v * 31 + s.charCodeAt(i)) >>> 0; return v;
}

const DOC_TYPES: ApprovalDocType[] = ['purchase', 'travel', 'leave', 'contract', 'policy', 'budget'];
const TYPE_LABELS: Record<ApprovalDocType, string> = {
  purchase: 'Худалдан авалт', travel: 'Томилолт', leave: 'Чөлөө', contract: 'Гэрээ', policy: 'Журам', budget: 'Төсөв',
};
const TITLES = [
  'Серверийн тоног төхөөрөмж худалдан авах',
  'Улаанбаатар–Дархан томилолт',
  'Жил бүрийн ажилтны чөлөо батлах',
  'Монгол Телеком үйлчилгээний гэрээ',
  'Мэдээллийн аюулгүй байдлын журам шинэчлэл',
  'ИТ тоног төхөөрөмжийн жилийн төсөв',
  'Клаудын сан үйлчилгээ худалдан авах',
  'Олон улс томилолт — Сингапур',
  'Эмчилгээний даатгалын гэрээ',
  'Ажлын байрны зохион байгуулалтын журам',
  'Хөгжүүлэлтийн нэмэлт тоног төхөөрөмж',
  'Хагас жилийн гүйцэтгэлийн тайлан батлах',
];
const APPROVER_ROLES = ['Хэлтсийн дарга', 'Санхүүгийн дарга', 'Гүйцэтгэх захирал'];

function makeSteps(seed: number, docIdx: number): ApprovalStep[] {
  const count = (seed % 2) + 2;
  return APPROVER_ROLES.slice(0, count).map((role, i) => {
    const approver = EMPLOYEES[(seed + i) % EMPLOYEES.length];
    let status: ApprovalStatus = 'pending';
    if (i < docIdx % 3) status = 'approved';
    else if (i === 0 && docIdx % 7 === 0) status = 'rejected';

    return {
      stepId: `step-${docIdx}-${i}`,
      role,
      approverName: approver.name,
      status,
      actedAt: status !== 'pending' ? new Date(Date.now() - (count - i) * 86400_000) : undefined,
    };
  });
}

function seedDocs(): ApprovalDocument[] {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const seed = h('approval' + i);
    const type = DOC_TYPES[seed % DOC_TYPES.length];
    const steps = makeSteps(seed, i);
    const currentStep = steps.findIndex(s => s.status === 'pending');
    const overall: ApprovalStatus = steps.some(s => s.status === 'rejected')
      ? 'rejected'
      : steps.every(s => s.status === 'approved')
      ? 'approved'
      : 'pending';

    const createdAt = new Date(now);
    createdAt.setDate(createdAt.getDate() - (seed % 20));

    const requester = EMPLOYEES[(seed * 3) % EMPLOYEES.length];
    return {
      id: `appr-${i.toString().padStart(3, '0')}`,
      title: TITLES[seed % TITLES.length],
      type,
      requestedBy: requester.id,
      requestedByName: requester.name,
      currentStep: currentStep === -1 ? steps.length - 1 : currentStep,
      steps,
      status: overall,
      createdAt,
      description: `${TYPE_LABELS[type]}-тай холбоотой баримт бичиг батлуулах хүсэлт. Дэлгэрэнгүй мэдээллийг хавсаргасан файлаас харна уу.`,
    };
  });
}

@Injectable({ providedIn: 'root' })
export class ApprovalService {
  private _docs = signal<ApprovalDocument[]>(seedDocs());

  docs = this._docs.asReadonly();
  pending = computed(() => this._docs().filter(d => d.status === 'pending'));
  approved = computed(() => this._docs().filter(d => d.status === 'approved'));
  rejected = computed(() => this._docs().filter(d => d.status === 'rejected'));

  approve(docId: string, stepId: string, comment?: string) {
    this._docs.update(list => list.map(doc => {
      if (doc.id !== docId) return doc;
      const steps = doc.steps.map(s =>
        s.stepId === stepId ? { ...s, status: 'approved' as ApprovalStatus, comment, actedAt: new Date() } : s
      );
      const allApproved = steps.every(s => s.status === 'approved');
      const next = steps.findIndex(s => s.status === 'pending');
      return { ...doc, steps, status: allApproved ? 'approved' as ApprovalStatus : 'pending' as ApprovalStatus, currentStep: next === -1 ? doc.currentStep : next };
    }));
  }

  reject(docId: string, stepId: string, comment?: string) {
    this._docs.update(list => list.map(doc => {
      if (doc.id !== docId) return doc;
      const steps = doc.steps.map(s =>
        s.stepId === stepId ? { ...s, status: 'rejected' as ApprovalStatus, comment, actedAt: new Date() } : s
      );
      return { ...doc, steps, status: 'rejected' as ApprovalStatus };
    }));
  }

  typeLabel(t: ApprovalDocType): string {
    const m: Record<ApprovalDocType, string> = {
      purchase: 'Худалдан авалт', travel: 'Томилолт', leave: 'Чөлөө',
      contract: 'Гэрээ', policy: 'Журам', budget: 'Төсөв',
    };
    return m[t];
  }
}
