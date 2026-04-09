import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';
import { LoginComponent } from './features/auth/login/login';
import { SignupComponent } from './features/auth/signup/signup';
import { EmployeeListComponent } from './features/employees/employee-list/employee-list';
import { EmployeeAddComponent } from './features/employees/employee-add/employee-add';
import { EmployeeDetailsComponent } from './features/employees/employee-details/employee-details';
import { EmployeeEditComponent } from './features/employees/employee-edit/employee-edit';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'employees' },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  { path: 'employees', component: EmployeeListComponent, canActivate: [authGuard] },
  { path: 'employees/add', component: EmployeeAddComponent, canActivate: [authGuard] },
  { path: 'employees/:id/edit', component: EmployeeEditComponent, canActivate: [authGuard] },
  { path: 'employees/:id', component: EmployeeDetailsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'employees' }
];
