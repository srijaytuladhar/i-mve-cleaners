import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'dashboard',
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./features/dashboard/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'tasks',
                loadComponent: () => import('./features/dashboard/task-management/task-management.component').then(m => m.TaskManagementComponent)
            },
            {
                path: 'quotes',
                loadComponent: () => import('./features/dashboard/quote-details/quote-details.component').then(m => m.QuoteDetailsComponent)
            }
        ]
    },
    {
        path: 'clients',
        loadComponent: () => import('./features/clients/clients-list/clients-list.component').then(m => m.ClientsListComponent),
        canActivate: [authGuard]
    },
    {
        path: 'jobs',
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./features/jobs/job-list/job-list.component').then(m => m.JobListComponent)
            },
            {
                path: ':id',
                loadComponent: () => import('./features/jobs/job-detail/job-detail.component').then(m => m.JobDetailComponent)
            }
        ]
    },
    {
        path: 'calendar',
        loadComponent: () => import('./features/calendar/calendar-view/calendar-view.component').then(m => m.CalendarViewComponent),
        canActivate: [authGuard]
    },
    {
        path: 'payments',
        loadComponent: () => import('./features/payments/payments-list/payments-list.component').then(m => m.PaymentsListComponent),
        canActivate: [authGuard]
    },
    {
        path: 'messages',
        loadComponent: () => import('./features/messages/messages-list/messages-list.component').then(m => m.MessagesListComponent),
        canActivate: [authGuard]
    },
    {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings-layout/settings-layout.component').then(m => m.SettingsLayoutComponent),
        canActivate: [authGuard],
        children: [
            { path: '', redirectTo: 'company', pathMatch: 'full' },
            {
                path: 'company',
                loadComponent: () => import('./features/settings/company-settings/company-settings.component').then(m => m.CompanySettingsComponent)
            },
            {
                path: 'email-templates',
                loadComponent: () => import('./features/settings/email-templates/email-templates.component').then(m => m.EmailTemplatesComponent)
            },
            {
                path: 'email-canvas',
                loadComponent: () => import('./features/settings/email-canvas/email-canvas.component').then(m => m.EmailCanvasComponent)
            }
        ]
    },
    {
        path: 'earnings',
        loadComponent: () => import('./features/earnings/earnings/earnings.component').then(m => m.EarningsComponent),
        canActivate: [authGuard]
    },
    {
        path: 'admin',
        loadComponent: () => import('./features/admin/admin-panel/admin-panel.component').then(m => m.AdminPanelComponent),
        canActivate: [authGuard]
    },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: '**', redirectTo: 'dashboard' }
];
