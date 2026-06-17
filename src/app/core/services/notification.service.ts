import { Injectable, signal, computed } from '@angular/core';
import { AppNotification, NotifType } from '../models';

const SEED: AppNotification[] = [
  { id: 'n1', type: 'task', title: 'Даалгавар хуваарилагдлаа', body: 'API гарцын гүйцэтгэлийн дүн шинжилгээ даалгаврыг танд хуваарилав', read: false, createdAt: new Date(Date.now() - 5 * 60_000), link: '/tasks/task-002' },
  { id: 'n2', type: 'approval', title: 'Баталгаажуулалт хүлээж байна', body: 'Тоног төхөөрөмж худалдан авах хүсэлт таны зөвшөөрлийг хүлээж байна', read: false, createdAt: new Date(Date.now() - 22 * 60_000), link: '/approvals' },
  { id: 'n3', type: 'leave', title: 'Чөлөөний хүсэлт', body: 'Б.Мөнхбаатар 3 хоногийн чөлөо хүссэн байна', read: false, createdAt: new Date(Date.now() - 45 * 60_000), link: '/leaves' },
  { id: 'n4', type: 'contract', title: 'Гэрээ дуусч байна', body: 'Монгол Телеком үйлчилгээний гэрээ 14 хоногт дуусна', read: true, createdAt: new Date(Date.now() - 2 * 3600_000), link: '/contracts' },
  { id: 'n5', type: 'system', title: 'Серверийн ачаалал өндөр', body: 'ERP-001 системийн CPU ашиглалт 89%-д хүрлээ', read: true, createdAt: new Date(Date.now() - 3 * 3600_000), link: '/systems/1' },
  { id: 'n6', type: 'mention', title: 'Та дурдагдлаа', body: 'Д.Батбаяр даалгаврын тайлбарт таны нэрийг дурдлаа', read: true, createdAt: new Date(Date.now() - 5 * 3600_000), link: '/tasks/task-004' },
  { id: 'n7', type: 'task', title: 'Даалгавар буцаагдлаа', body: 'Нэвтрэх системийн алдаа засварлах даалгавар шинжилгээнд буцаагдлаа', read: true, createdAt: new Date(Date.now() - 24 * 3600_000), link: '/tasks/task-001' },
];

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private _notifs = signal<AppNotification[]>(SEED);

  all = this._notifs.asReadonly();
  unread = computed(() => this._notifs().filter(n => !n.read));
  unreadCount = computed(() => this.unread().length);

  markRead(id: string) {
    this._notifs.update(list => list.map(n => n.id === id ? { ...n, read: true } : n));
  }

  markAllRead() {
    this._notifs.update(list => list.map(n => ({ ...n, read: true })));
  }

  push(notif: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) {
    const id = 'n-' + Math.random().toString(36).slice(2);
    this._notifs.update(list => [
      { ...notif, id, read: false, createdAt: new Date() },
      ...list,
    ]);
  }

  typeIcon(t: NotifType): string {
    const icons: Record<NotifType, string> = {
      task: '📋', leave: '🌴', approval: '✅', contract: '📄', system: '🖥️', mention: '💬',
    };
    return icons[t];
  }

  typeColor(t: NotifType): string {
    const colors: Record<NotifType, string> = {
      task: '#6366f1', leave: '#10b981', approval: '#f59e0b', contract: '#3b82f6', system: '#ef4444', mention: '#8b5cf6',
    };
    return colors[t];
  }
}
