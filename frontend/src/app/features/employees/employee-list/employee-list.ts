import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeRow } from '../../../core/models/employee-row';
import { EmployeeService } from '../../../core/services/employee';

/** Run after the current CD pass so Apollo updates do not trigger NG0100 in dev mode. */
function scheduleViewUpdate(fn: () => void): void {
  queueMicrotask(fn);
}

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeListComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  employees: EmployeeRow[] = [];

  department = '';
  designation = '';

  readonly placeholderImg =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect fill="#dee2e6" width="60" height="60"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6c757d" font-size="10">Photo</text></svg>'
    );

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.employeeService.getEmployees().subscribe({
      next: (rows) => {
        scheduleViewUpdate(() => {
          this.employees = rows;
          this.cdr.detectChanges();
        });
      },
      error: (err) => console.error(err)
    });
  }

  searchEmployees(): void {
    const d = this.department.trim() || undefined;
    const pos = this.designation.trim() || undefined;
    this.employeeService.searchEmployees(d, pos).subscribe({
      next: (res) => {
        const list =
          (res.data as { searchEmployeeByDepartmentOrPosition: EmployeeRow[] })
            ?.searchEmployeeByDepartmentOrPosition ?? [];
        scheduleViewUpdate(() => {
          this.employees = list;
          this.cdr.detectChanges();
        });
      },
      error: (err) => console.error(err)
    });
  }

  clearSearch(): void {
    this.department = '';
    this.designation = '';
    this.loadAll();
  }

  viewEmployee(id: string): void {
    void this.router.navigate(['/employees', id]);
  }

  editEmployee(id: string): void {
    void this.router.navigate(['/employees', id, 'edit']);
  }

  deleteEmployee(id: string): void {
    if (!globalThis.confirm('Delete this employee?')) {
      return;
    }
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => this.loadAll(),
      error: (err) => console.error(err)
    });
  }

  onImgError(event: Event): void {
    const el = event.target as HTMLImageElement;
    el.src = this.placeholderImg;
  }
}
