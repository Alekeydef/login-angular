import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    email: string;
    name: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    const user = this.getUserFromStorage();
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
  // Simulación de login sin backend
  return new Observable(observer => {
    setTimeout(() => {
      // Validar credenciales de prueba
      if (credentials.email === 'admin@admin.com' && credentials.password === '123456') {
        const response: AuthResponse = {
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' + btoa(JSON.stringify({
            id: 1,
            email: credentials.email,
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // expira en 24 horas
          })),
          user: {
            id: 1,
            email: credentials.email,
            name: 'Usuario de Prueba'
          }
        };
        
        // Guardar en localStorage
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.currentUserSubject.next(response.user);
        
        observer.next(response);
        observer.complete();
      } else {
        observer.error({ 
          error: { message: 'Credenciales inválidas. Usa admin@admin.com / 123456' } 
        });
      }
    }, 1000); // Simula delay de red
  });
}
  
  register(credentials: LoginCredentials): Observable<any> {
    // Simulación de registro sin backend
    return new Observable(observer => {
      setTimeout(() => {
        // Simular que el email 'admin@admin.com' ya existe
        if (credentials.email === 'admin@admin.com') {
          observer.error({ error: { message: 'El usuario ya existe' } });
          return;
        }

        // Guardar usuario simulado en localStorage (como lista de registrados)
        const stored = localStorage.getItem('registeredUsers');
        const users = stored ? JSON.parse(stored) : [];
        users.push({ email: credentials.email });
        localStorage.setItem('registeredUsers', JSON.stringify(users));

        observer.next({ message: 'Registrado correctamente' });
        observer.complete();
      }, 800);
    });
  }
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  private getUserFromStorage(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp;
      return (Math.floor((new Date).getTime() / 1000)) >= expiry;
    } catch (error) {
      return true;
    }
  }
}