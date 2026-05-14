import { Component, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService, PatientUpdateDto } from '../../services/api-service';

@Component({
  selector: 'app-admin-patients',
  standalone: true,
  imports: [CommonModule, HttpClientModule, ReactiveFormsModule],
  templateUrl: './admin-patients.html',
  styleUrl: './admin-patients.css',
})
export class AdminPatients {
  patients: any[] = [];
  loading = true;
  errorMessage = '';

  // Add (inline) state
  adding = false;
  addForm: FormGroup;

  // Edit dialog state
  editing = false;
  editForm: FormGroup;
  editingPatient: any | null = null;
  @ViewChild('editDialog') editDialog!: ElementRef<HTMLDialogElement>;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    // Add form (INLINE)
    this.addForm = this.fb.group({
      externalPatientId: [null, [Validators.required]],
      age: [null],
      gender: [''],
      weightKg: [null],
      heightM: [null],
    });

    // Edit form (externalPatientId is NOT edited)
    this.editForm = this.fb.group({
      age: [null],
      gender: [''],
      weightKg: [null],
      heightM: [null],
    });

    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.getPatients().subscribe({
      next: (data: any[]) => {
        this.patients = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load patients';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // ---------- ADD (INLINE) ----------

  onAddInline(): void {
    if (this.addForm.invalid) return;

    this.adding = true;
    const payload = this.cleanPayload(this.addForm.value);

    this.api.addPatient(payload).subscribe({
      next: () => {
        this.adding = false;
        this.resetAddForm();
        this.loadPatients();
      },
      error: () => {
        this.adding = false;
        alert('Failed to add patient (maybe duplicate externalPatientId?)');
      },
    });
  }

  resetAddForm(): void {
    this.addForm.reset({
      externalPatientId: null,
      age: null,
      gender: '',
      weightKg: null,
      heightM: null,
    });
  }

  // ---------- EDIT (DIALOG) ----------

  openEditDialog(patient: any): void {
    this.editingPatient = patient;

    this.editForm.reset({
      age: patient?.age ?? null,
      gender: patient?.gender ?? '',
      weightKg:
        typeof patient?.weightKg === 'number'
          ? Number(patient.weightKg.toFixed(1))
          : null,
      heightM:
        typeof patient?.heightM === 'number'
          ? Number(patient.heightM.toFixed(2))
          : null,
    });

    this.editDialog.nativeElement.showModal();
  }

  closeEditDialog(): void {
    this.editDialog.nativeElement.close();
    this.editingPatient = null;
  }

  onEditFromDialog(): void {
    if (!this.editingPatient) return;

    this.editing = true;
    const payload: PatientUpdateDto = this.cleanPayload(this.editForm.value);

    this.api.updatePatient(this.editingPatient._id, payload).subscribe({
      next: () => {
        this.editing = false;
        this.closeEditDialog();
        this.loadPatients();
      },
      error: () => {
        this.editing = false;
        alert('Failed to update patient');
      },
    });
  }

  // ---------- DELETE ----------

  deletePatient(id: string): void {
    if (!confirm('Are you sure you want to delete this patient?')) return;

    this.api.deletePatient(id).subscribe({
      next: () => this.loadPatients(),
      error: () => alert('Failed to delete patient'),
    });
  }

  // ---------- HELPERS ----------

  private cleanPayload<T extends Record<string, any>>(raw: T): T {
    const copy: any = { ...raw };

    Object.keys(copy).forEach((k) => {
      const v = copy[k];
      if (v === '' || v === null || v === undefined) delete copy[k];
    });

    return copy;
  }
}