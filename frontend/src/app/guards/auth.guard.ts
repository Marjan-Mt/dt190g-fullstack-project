import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';
import { environment } from '../../environments/environment'; // Use config (no hardcode)

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const http = inject(HttpClient);

  return http
    .get(`${environment.apiUrl}/me`, { withCredentials: true }) // Check session
    .pipe(
      map(() => true),
      catchError(() => {
        router.navigate(['/login']); // Not logged in
        return of(false);
      })
    );
};