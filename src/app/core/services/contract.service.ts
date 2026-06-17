import { Injectable, signal, computed } from '@angular/core';
import { Contract, ContractStatus, ContractType } from '../models';
import { EMPLOYEES } from '../data/employees.data';

function h(s: string): number {
  let v = 0; for (let i = 0; i < s.length; i++) v = (v * 31 + s.charCodeAt(i)) >>> 0; return v;
}

const TYPES: ContractType[] = ['vendor', 'service', 'nda', 'license', 'employee'];
const COUNTERPARTIES = [
  'Монгол Телеком ХК', 'Юнивижн ХХК', 'Дата Центр ХК', 'Сайбер Секьюрити ХХК',
  'Микрософт Монгол', 'Оракл Монгол', 'Хуаwei Монгол', 'Лего Технологи ХХК',
  'Е-Засаглал ТӨК', 'НТС Монгол ХХК', 'Арт Системс ХХК', 'Дижитал Вэй ХХК',
];
const TAGS_POOL = ['яаралтай', 'сунгалт', 'шинэ', 'чухал', 'хяналт', 'урт хугацаа'];

function seedContracts(): Contract[] {
  const now = new Date();
  return Array.from({ length: 18 }, (_, i) => {
    const seed = h('contract' + i);
    const type = TYPES[seed % TYPES.length];
    const start = new Date(now);
    start.setFullYear(start.getFullYear() - 1 + (seed % 2));
    start.setMonth((seed % 12));
    const durationMonths = [6, 12, 24, 36][seed % 4];
    const end = new Date(start);
    end.setMonth(end.getMonth() + durationMonths);

    const daysUntilEnd = Math.floor((end.getTime() - now.getTime()) / 86400_000);
    let status: ContractStatus;
    if (daysUntilEnd < 0) status = 'expired';
    else if (daysUntilEnd < 30) status = 'expiring';
    else if (i < 2) status = 'draft';
    else status = 'active';

    const value = [5_000_000, 12_000_000, 25_000_000, 50_000_000, 100_000_000, null][seed % 6];
    const owner = EMPLOYEES[seed % EMPLOYEES.length].name;
    const tags = [TAGS_POOL[seed % TAGS_POOL.length]];
    if (status === 'expiring') tags.push('яаралтай');

    return {
      id: `contract-${i.toString().padStart(3, '0')}`,
      title: `${COUNTERPARTIES[seed % COUNTERPARTIES.length]} — ${['үйлчилгээний', 'хамтын ажиллагааны', 'нийлүүлэлтийн', 'лицензийн'][seed % 4]} гэрээ`,
      type,
      counterparty: COUNTERPARTIES[seed % COUNTERPARTIES.length],
      startDate: start,
      endDate: end,
      value: value ?? undefined,
      status,
      owner,
      tags,
      createdAt: new Date(start),
    };
  });
}

@Injectable({ providedIn: 'root' })
export class ContractService {
  private _contracts = signal<Contract[]>(seedContracts());

  contracts = this._contracts.asReadonly();
  active = computed(() => this._contracts().filter(c => c.status === 'active'));
  expiring = computed(() => this._contracts().filter(c => c.status === 'expiring'));
  expired = computed(() => this._contracts().filter(c => c.status === 'expired'));
  drafts = computed(() => this._contracts().filter(c => c.status === 'draft'));

  daysUntilExpiry(c: Contract): number {
    return Math.floor((c.endDate.getTime() - Date.now()) / 86400_000);
  }

  typeLabel(t: ContractType): string {
    const m: Record<ContractType, string> = {
      vendor: 'Нийлүүлэгч', employee: 'Ажилтан', service: 'Үйлчилгээ', nda: 'NDA', license: 'Лиценз',
    };
    return m[t];
  }

  statusLabel(s: ContractStatus): string {
    const m: Record<ContractStatus, string> = {
      active: 'Идэвхтэй', expiring: 'Дуусч байна', expired: 'Дууссан', draft: 'Ноорог',
    };
    return m[s];
  }
}
