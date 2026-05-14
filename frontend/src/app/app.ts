import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ApiService } from './services/api-service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  isLoggedIn = false;
  loadingAuth = true;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    // Check auth once at startup
    this.checkAuth();

    // Re-check auth after each navigation (updates navbar state)
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.checkAuth());
  }

  private checkAuth(): void {
    this.loadingAuth = true;

    this.api.me().subscribe({
      next: () => {
        this.isLoggedIn = true;
        this.loadingAuth = false;
      },
      error: () => {
        this.isLoggedIn = false;
        this.loadingAuth = false;
      },
    });
  }

  logout(): void {
    this.api.logout().subscribe({
      next: () => {
        // Navigate to login then refresh auth state
        this.router.navigate(['/login']).then(() => this.checkAuth());
      },
      error: () => {
        // Even if logout fails, force UI to logged-out state
        this.router.navigate(['/login']).then(() => this.checkAuth());
      },
    });
  }
}
