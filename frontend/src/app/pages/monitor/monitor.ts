import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ApiService } from '../../services/api-service';

@Component({
  selector: 'app-monitor',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './monitor.html',
  styleUrl: './monitor.css',
})
export class Monitor {
  loading = true;
  errorMessage = '';

  // Table rows returned from /api/v1/monitor
  rows: any[] = [];

  // Pagination state
  page = 1;
  totalPages = 1;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {
    this.loadMonitor();
  }

  // Load one page from backend
  loadMonitor(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.getMonitor(this.page).subscribe({
      next: (res: any) => {
        // res = { page, totalPages, data }
        this.rows = res.data ?? [];
        this.totalPages = res.totalPages ?? 1;

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load monitor data';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // Go to next page
  nextPage(): void {
    if (this.page >= this.totalPages) return;
    this.page++;
    this.loadMonitor();
  }

  // Go to previous page
  prevPage(): void {
    if (this.page <= 1) return;
    this.page--;
    this.loadMonitor();
  }
}