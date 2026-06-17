import { Injectable, signal, computed } from '@angular/core';
import { Employee } from '../models';
import { EMPLOYEES } from '../data/employees.data';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser = signal<Employee | null>(null);

  currentUser = this._currentUser.asReadonly();
  isLoggedIn = computed(() => this._currentUser() !== null);

  login(employeeId: string): boolean {
    const emp = EMPLOYEES.find(e => e.id === employeeId);
    if (emp) {
      this._currentUser.set(emp);
      localStorage.setItem('currentUserId', employeeId);
      return true;
    }
    return false;
  }

  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem('currentUserId');
  }

  restoreSession(): void {
    const id = localStorage.getItem('currentUserId');
    if (id) this.login(id);
  }
}
