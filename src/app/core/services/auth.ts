import { Injectable, signal, computed, effect, inject, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { User, AuthResponse } from '../models/user.modal';
import { StorageService } from './storage';
import { MockApiService } from './mock-api';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private storageService = inject(StorageService);
  private mockApi = inject(MockApiService);
  private router = inject(Router);
  private isBrowser: boolean;

  // Signals
  private currentUserSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);
  private loadingSignal = signal<boolean>(false);

  // Computed signals
  public currentUser = computed(() => this.currentUserSignal());
  public isAuthenticated = computed(() => !!this.currentUserSignal());
  public isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');
  public isLoading = computed(() => this.loadingSignal());
  public userName = computed(() => this.currentUserSignal()?.name || 'User');

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    
    // Only restore session in browser
    if (this.isBrowser) {
      this.restoreSession();
    }

    // Persist session changes - only in browser
    effect(() => {
      if (!this.isBrowser) return;
      
      const user = this.currentUserSignal();
      const token = this.tokenSignal();

      if (user && token) {
        this.storageService.set('user', user);
        this.storageService.set('token', token);
      } else {
        this.storageService.remove('user');
        this.storageService.remove('token');
      }
    });
  }

  private restoreSession(): void {
    const user = this.storageService.get<User>('user');
    const token = this.storageService.get<string>('token');

    if (user && token) {
      this.currentUserSignal.set(user);
      this.tokenSignal.set(token);
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {
    this.loadingSignal.set(true);
    
    return this.mockApi.login({ email, password }).pipe(
      tap({
        next: (response) => {
          this.currentUserSignal.set(response.user);
          this.tokenSignal.set(response.token);
          this.loadingSignal.set(false);
        },
        error: () => {
          this.loadingSignal.set(false);
        }
      })
    );
  }

  register(userData: any): Observable<AuthResponse> {
    this.loadingSignal.set(true);
    
    return this.mockApi.register(userData).pipe(
      tap({
        next: (response) => {
          this.currentUserSignal.set(response.user);
          this.tokenSignal.set(response.token);
          this.loadingSignal.set(false);
        },
        error: () => {
          this.loadingSignal.set(false);
        }
      })
    );
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);
    this.storageService.clear();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  hasRole(role: string): boolean {
    const user = this.currentUserSignal();
    return user?.role === role;
  }

  updateUser(user: Partial<User>): void {
    const currentUser = this.currentUserSignal();
    if (currentUser) {
      this.currentUserSignal.set({ ...currentUser, ...user });
    }
  }
}