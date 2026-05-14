import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { AdminPatients } from './pages/admin-patients/admin-patients';
import { AdminVitals } from './pages/admin-vitals/admin-vitals';
import { Monitor } from './pages/monitor/monitor';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Public read-only page (no login required)
  { path: 'monitor', component: Monitor },

  // Login page
  { path: 'login', component: Login },

  // Admin pages (protected)
  {
    path: 'admin/patients',
    component: AdminPatients,
    canActivate: [authGuard],
  },
  {
    path: 'admin/vitals',
    component: AdminVitals,
    canActivate: [authGuard],
  },

  // Default page
  { path: '', redirectTo: 'monitor', pathMatch: 'full' },

  // Fallback
  { path: '**', redirectTo: 'monitor' },
];