import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee';

@Component({
  selector: 'app-employee-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-edit.html',
  styleUrl: './employee-edit.css'
})
export class EmployeeEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private employeeService = inject(EmployeeService);
  private cdr = inject(ChangeDetectorRef);

  employeeId = '';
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

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.employeeId = id;

    this.employeeService.getEmployeeById(id).subscribe({
      next: (result) => {
        const emp = (result.data as { searchEmployeeById: Record<string, unknown> | null })
          ?.searchEmployeeById;
        if (!emp) {
          return;
        }
        const joined = emp['date_of_joining'] as string;
        queueMicrotask(() => {
          this.employeeForm.patchValue({
            first_name: emp['first_name'] as string,
            last_name: emp['last_name'] as string,
            email: emp['email'] as string,
            gender: emp['gender'] as string,
            designation: emp['designation'] as string,
            salary: emp['salary'] as number,
            department: emp['department'] as string,
            employee_photo: emp['employee_photo'] as string,
            date_of_joining: joined?.split('T')[0] ?? joined
          });
          this.photoPreview = emp['employee_photo'] as string;
          this.cdr.detectChanges();
        });
      },
      error: (err) => console.error(err)
    });
  }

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

    this.employeeService.updateEmployee(this.employeeId, payload).subscribe({
      next: () => void this.router.navigateByUrl('/employees'),
      error: (err) => console.error(err)
    });
  }
}
