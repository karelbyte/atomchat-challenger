import { Injectable, signal, computed } from '@angular/core';
import { User } from '../models/user.model';

const STORAGE_KEY = 'atomchat_session';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly userSignal = signal<User | null>(null);
  private readonly tokenSignal = signal<string | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.userSignal() !== null);

  constructor() {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const { user, token } = JSON.parse(raw) as { user: User; token: string };
          if (user?.id && user?.email && token) {
            this.userSignal.set(user);
            this.tokenSignal.set(token);
          }
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    }
  }

  setUser(user: User, token: string): void {
    this.userSignal.set(user);
    this.tokenSignal.set(token);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
    }
  }

  clear(): void {
    this.userSignal.set(null);
    this.tokenSignal.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
}
