import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee';

@Component({
  selector: 'app-employee-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-add.html',
  styleUrl: './employee-add.css'
})
export class EmployeeAddComponent {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private router = inject(Router);

  photoPreview: string | null = null;

  employeeForm = this.fb.nonNullable.group({
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    gender: ['', Validators.required],
    designation: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(1)]],
    department: ['', Validators.required],
    employee_photo: ['', Validators.required],
    date_of_joining: ['', Validators.required]
  });

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      return;
    }
    if (file.size > 2_500_000) {
      alert('Please choose an image under 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      this.employeeForm.patchValue({ employee_photo: dataUrl });
      this.photoPreview = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const raw = this.employeeForm.getRawValue();
    const payload = {
      ...raw,
      salary: Number(raw.salary)
    };

    this.employeeService.addEmployee(payload).subscribe({
      next: () => void this.router.navigateByUrl('/employees'),
      error: (err) => console.error(err)
    });
  }
}
