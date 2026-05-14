import { Component, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService, VitalCreateDto, VitalUpdateDto } from '../../services/api-service';

@Component({
  selector: 'app-admin-vitals',
  standalone: true,
  imports: [CommonModule, HttpClientModule, ReactiveFormsModule],
  templateUrl: './admin-vitals.html',
  styleUrl: './admin-vitals.css',
})
export class AdminVitals {
  vitals: any[] = [];
  patients: any[] = [];

  loading = true;
  errorMessage = '';

  // Add dialog state
  adding = false;
  addForm: FormGroup;
  @ViewChild('addDialog') addDialog!: ElementRef<HTMLDialogElement>;

  // Edit dialog state
  editing = false;
  editForm: FormGroup;
  editingVital: any | null = null;
  @ViewChild('editDialog') editDialog!: ElementRef<HTMLDialogElement>;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    // Add form
    this.addForm = this.fb.group({
      patient: ['', [Validators.required]],
      heartRate: [null],
      respiratoryRate: [null],
      systolicBP: [null],
      diastolicBP: [null],
      temperatureC: [null],
      oxygenSaturation: [null],
    });

    // Edit form (patient not edited here)
    this.editForm = this.fb.group({
      heartRate: [null],
      respiratoryRate: [null],
      systolicBP: [null],
      diastolicBP: [null],
      temperatureC: [null],
      oxygenSaturation: [null],
    });

    this.loadAll();
  }

  // Load patients + vitals
  loadAll(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.getPatients().subscribe({
      next: (patients: any[]) => {
        this.patients = patients;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load patients';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.getVitals().subscribe({
      next: (vitals: any[]) => {
        // remove orphan vitals
        this.vitals = vitals.filter((v) => v && v.patient);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load vitals';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // ---------- ADD ----------
  openAddDialog(): void {
    this.addForm.reset({
      patient: '',
      heartRate: null,
      respiratoryRate: null,
      systolicBP: null,
      diastolicBP: null,
      temperatureC: null,
      oxygenSaturation: null,
    });

    this.addDialog.nativeElement.showModal();
  }

  closeAddDialog(): void {
    this.addDialog.nativeElement.close();
  }

  onAddFromDialog(): void {
    if (this.addForm.invalid) return;

    this.adding = true;

    const payload: VitalCreateDto = this.cleanPayload(this.addForm.value);

    this.api.addVital(payload).subscribe({
      next: () => {
        this.adding = false;
        this.closeAddDialog();
        this.loadAll();
      },
      error: () => {
        this.adding = false;
        alert('Failed to add vital');
      },
    });
  }

  // ---------- EDIT ----------
  openEditDialog(vital: any): void {
    this.editingVital = vital;

    this.editForm.reset({
      heartRate: vital?.heartRate ?? null,
      respiratoryRate: vital?.respiratoryRate ?? null,
      systolicBP: vital?.systolicBP ?? null,
      diastolicBP: vital?.diastolicBP ?? null,

      // 🔥 ROUND HERE (IMPORTANT)
      temperatureC:
        typeof vital?.temperatureC === 'number'
          ? Number(vital.temperatureC.toFixed(2))
          : null,

      oxygenSaturation:
        typeof vital?.oxygenSaturation === 'number'
          ? Number(vital.oxygenSaturation.toFixed(2))
          : null,
    });

    this.editDialog.nativeElement.showModal();
  }

  closeEditDialog(): void {
    this.editDialog.nativeElement.close();
    this.editingVital = null;
  }

  onEditFromDialog(): void {
    if (!this.editingVital) return;

    this.editing = true;

    const payload: VitalUpdateDto = this.cleanPayload(this.editForm.value);

    this.api.updateVital(this.editingVital._id, payload).subscribe({
      next: () => {
        this.editing = false;
        this.closeEditDialog();
        this.loadAll();
      },
      error: () => {
        this.editing = false;
        alert('Failed to update vital');
      },
    });
  }

  // ---------- DELETE ----------
  deleteVital(id: string): void {
    if (!confirm('Are you sure you want to delete this vital?')) return;

    this.api.deleteVital(id).subscribe({
      next: () => this.loadAll(),
      error: () => alert('Failed to delete vital'),
    });
  }

  // ---------- UI helpers ----------
  fmtTemp(v: any): string {
    const t = v?.temperatureC;
    return typeof t === 'number' ? t.toFixed(1) : '-';
  }

  fmtSpO2(v: any): string {
    const s = v?.oxygenSaturation;
    return typeof s === 'number' ? s.toFixed(0) : '-';
  }

  // Remove empty keys before sending
  private cleanPayload<T extends Record<string, any>>(raw: T): T {
    const copy: any = { ...raw };

    Object.keys(copy).forEach((k) => {
      const v = copy[k];
      if (v === '' || v === null || v === undefined) delete copy[k];
    });

    return copy;
  }
}