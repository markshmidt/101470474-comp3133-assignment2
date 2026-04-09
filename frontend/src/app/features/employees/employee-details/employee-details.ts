import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee';

export interface EmployeeDetail {
  first_name: string;
  last_name: string;
  email: string;
  gender: string;
  department: string;
  designation: string;
  salary: number;
  employee_photo: string;
  date_of_joining: string;
}

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.css'
})
export class EmployeeDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private employeeService = inject(EmployeeService);
  private cdr = inject(ChangeDetectorRef);

  employee: EmployeeDetail | null = null;

  readonly placeholderImg =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><rect fill="#dee2e6" width="150" height="150"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6c757d" font-size="14">No image</text></svg>'
    );

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.employeeService.getEmployeeById(id).subscribe({
      next: (res) => {
        const emp =
          (res.data as { searchEmployeeById: EmployeeDetail | null })?.searchEmployeeById ?? null;
        queueMicrotask(() => {
          this.employee = emp;
          this.cdr.detectChanges();
        });
      },
      error: (err) => console.error(err)
    });
  }

  onImgError(event: Event): void {
    const el = event.target as HTMLImageElement;
    el.src = this.placeholderImg;
  }
}
