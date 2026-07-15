import { Injectable, Inject, PLATFORM_ID, signal, effect } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private isBrowser: boolean;
  private storage = signal<Storage | null>(null);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      this.storage.set(sessionStorage);
    }
  }

  get<T>(key: string): T | null {
    if (!this.isBrowser) {
      return null;
    }

    try {
      const storage = this.storage();
      if (!storage) return null;
      const item = storage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from storage:', error);
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      const storage = this.storage();
      if (storage) {
        storage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      console.error('Error writing to storage:', error);
    }
  }

  remove(key: string): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      const storage = this.storage();
      if (storage) {
        storage.removeItem(key);
      }
    } catch (error) {
      console.error('Error removing from storage:', error);
    }
  }

  clear(): void {
    if (!this.isBrowser) {
      return;
    }

    try {
      const storage = this.storage();
      if (storage) {
        storage.clear();
      }
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  has(key: string): boolean {
    if (!this.isBrowser) {
      return false;
    }

    const storage = this.storage();
    return storage ? storage.getItem(key) !== null : false;
  }
}