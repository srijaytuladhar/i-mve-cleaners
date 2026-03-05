import { Injectable, signal, inject } from '@angular/core';
import { LocalStorageService } from './local-storage.service';
import { Cleaner } from '../../shared/models/models';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private storage = inject(LocalStorageService);
    private router = inject(Router);

    private readonly USERS_KEY = 'cleaning_users';
    private readonly SESSION_KEY = 'cleaning_session';

    currentUser = signal<Cleaner | null>(this.storage.getItem<Cleaner>(this.SESSION_KEY));

    register(user: Cleaner): boolean {
        const users = this.storage.getItem<Cleaner[]>(this.USERS_KEY) || [];
        if (users.find(u => u.email === user.email)) {
            return false;
        }
        users.push(user);
        this.storage.setItem(this.USERS_KEY, users);
        return true;
    }

    login(email: string, password: string): boolean {
        const users = this.storage.getItem<Cleaner[]>(this.USERS_KEY) || [];
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            const { password, ...userWithoutPassword } = user;
            this.currentUser.set(userWithoutPassword as Cleaner);
            this.storage.setItem(this.SESSION_KEY, userWithoutPassword);
            return true;
        }
        return false;
    }

    logout(): void {
        this.currentUser.set(null);
        this.storage.removeItem(this.SESSION_KEY);
        this.router.navigate(['/login']);
    }

    isLoggedIn(): boolean {
        return !!this.currentUser();
    }
}
