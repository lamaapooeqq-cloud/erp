import { Department } from '../models';

export const DEPARTMENTS: Department[] = [
  { id: 'dev1',     name: 'Хөгжүүлэлтийн газар 1', shortName: 'ХГ-1',  color: '#6366f1' },
  { id: 'dev2',     name: 'Хөгжүүлэлтийн газар 2', shortName: 'ХГ-2',  color: '#8b5cf6' },
  { id: 'infra',    name: 'Дэд бүтцийн газар',      shortName: 'ДБГ',   color: '#0ea5e9' },
  { id: 'project',  name: 'Төслийн удирдлагийн газар', shortName: 'ТУГ', color: '#10b981' },
  { id: 'security', name: 'Аюулгүй байдлын нэгж',   shortName: 'АБН',  color: '#f59e0b' },
];
