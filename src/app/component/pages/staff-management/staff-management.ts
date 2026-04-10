import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

type StaffTab = 'employees' | 'shifts' | 'payroll';
type StaffDialog = 'employee' | 'payroll' | null;
type EmployeeStatus = 'active' | 'on leave' | 'inactive';
type PayrollStatus = 'paid' | 'pending';

interface EmployeeRow {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: EmployeeStatus;
  joinDate: string;
  shift: string;
  salary: number;
  gender: string;
  phone: string;
}

interface PayrollRow {
  employee: string;
  period: string;
  datePaid: string;
  netPay: number;
  status: PayrollStatus;
}

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './staff-management.html',
  styleUrl: './staff-management.scss',
})
export class StaffManagement {
  readonly tabs: { value: StaffTab; label: string }[] = [
    { value: 'employees', label: 'All Employees' },
    { value: 'shifts', label: "Today\'s Shifts" },
    { value: 'payroll', label: 'Payroll' },
  ];

  readonly departmentOptions = ['Restaurant', 'Reception', 'Housekeeping', 'Administration', 'Security'];
  readonly roleOptions = ['Instructor', 'Receptionist', 'Chef', 'Housekeeper', 'Manager', 'Security Guard'];
  readonly employmentTypes = ['Full Time', 'Part Time', 'Contract', 'Intern'];
  readonly shiftOptions = ['Morning', 'Afternoon', 'Evening', 'Night'];
  readonly genderOptions = ['Male', 'Female', 'Other'];
  readonly monthOptions = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  activeTab: StaffTab = 'employees';
  activeDialog: StaffDialog = null;
  searchTerm = '';
  roleFilter = 'All Roles';
  departmentFilter = 'All Departments';
  payrollRowsPerPage = 2;
  payrollPage = 1;
  payrollMessage = '';

  employees: EmployeeRow[] = [
    {
      id: 'EMP-123123',
      name: 'Billy Bob',
      email: 'billy@bob.com',
      role: 'Instructor',
      department: 'Restaurant',
      status: 'active',
      joinDate: '1/10/2026',
      shift: 'Morning',
      salary: 2500,
      gender: 'Male',
      phone: '555-123-4567',
    },
    {
      id: 'EMP-0000',
      name: 'ayoo gg',
      email: 'a@a.com',
      role: 'Receptionist',
      department: 'Restaurant',
      status: 'active',
      joinDate: 'N/A',
      shift: 'Evening',
      salary: 1800,
      gender: 'Female',
      phone: '555-987-0000',
    },
  ];

  payrollHistory: PayrollRow[] = [
    {
      employee: 'ayoo gg',
      period: 'February 2026',
      datePaid: 'Mar 07, 2026',
      netPay: 200,
      status: 'paid',
    },
    {
      employee: 'Billy Bob',
      period: 'January 2026',
      datePaid: 'Feb 07, 2026',
      netPay: 2300,
      status: 'paid',
    },
  ];

  readonly employeeForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    dateOfBirth: ['', Validators.required],
    gender: ['', Validators.required],
    employeeId: ['', [Validators.required, Validators.minLength(4)]],
    department: ['', Validators.required],
    jobRole: ['', Validators.required],
    employmentType: ['', Validators.required],
    joiningDate: ['', Validators.required],
    defaultShift: ['', Validators.required],
    monthlySalary: ['', [Validators.required, Validators.min(1)]],
    emergencyName: ['', Validators.required],
    emergencyPhone: ['', Validators.required],
  });

  readonly payrollForm = this.fb.group({
    employee: ['', Validators.required],
    month: ['', Validators.required],
    year: [2026, [Validators.required, Validators.min(2000)]],
    baseSalary: [0, [Validators.required, Validators.min(0)]],
    bonuses: [0, [Validators.required, Validators.min(0)]],
    deductions: [0, [Validators.required, Validators.min(0)]],
    notes: [''],
  });

  constructor(private fb: FormBuilder) {}

  get filteredEmployees(): EmployeeRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    let rows = [...this.employees];

    if (this.roleFilter !== 'All Roles') {
      rows = rows.filter(employee => employee.role === this.roleFilter);
    }

    if (this.departmentFilter !== 'All Departments') {
      rows = rows.filter(employee => employee.department === this.departmentFilter);
    }

    if (term) {
      rows = rows.filter(employee =>
        [
          employee.id,
          employee.name,
          employee.email,
          employee.role,
          employee.department,
          employee.status,
          employee.joinDate,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term),
      );
    }

    return rows;
  }

  get pagedEmployees(): EmployeeRow[] {
    const start = 0;
    return this.filteredEmployees.slice(start, start + 10);
  }

  get employeeCount(): number {
    return this.employees.length;
  }

  get onDutyCount(): number {
    return this.employees.filter(employee => employee.status === 'active').length;
  }

  get onLeaveCount(): number {
    return this.employees.filter(employee => employee.status === 'on leave').length;
  }

  get todayShiftCount(): number {
    return this.employees.filter(employee => employee.status === 'active').length;
  }

  get summaryCards() {
    return [
      { title: 'Total Staff', value: this.employeeCount, note: '+2 this month', tone: 'teal' },
      { title: 'On Duty', value: this.onDutyCount, note: 'Currently active', tone: 'green' },
      { title: 'On Leave', value: this.onLeaveCount, note: 'Next 7 days', tone: 'amber' },
    ];
  }

  get currentShifts(): EmployeeRow[] {
    return this.employees.filter(employee => employee.status === 'active');
  }

  get payrollHistoryPaged(): PayrollRow[] {
    const start = (this.payrollPage - 1) * this.payrollRowsPerPage;
    return this.payrollHistory.slice(start, start + this.payrollRowsPerPage);
  }

  get payrollTotalPages(): number {
    return Math.max(1, Math.ceil(this.payrollHistory.length / this.payrollRowsPerPage));
  }

  get payrollPages(): number[] {
    return Array.from({ length: this.payrollTotalPages }, (_, index) => index + 1);
  }

  get payrollSubtotal(): number {
    const base = Number(this.payrollForm.value.baseSalary ?? 0);
    const bonus = Number(this.payrollForm.value.bonuses ?? 0);
    const deductions = Number(this.payrollForm.value.deductions ?? 0);
    return base + bonus - deductions;
  }

  openEmployeeDialog(): void {
    this.activeDialog = 'employee';
  }

  openPayrollDialog(): void {
    this.activeDialog = 'payroll';
  }

  closeDialog(): void {
    this.activeDialog = null;
  }

  setTab(tab: StaffTab): void {
    this.activeTab = tab;
  }

  addEmployee(): void {
    this.employeeForm.markAllAsTouched();

    if (this.employeeForm.invalid) {
      return;
    }

    const value = this.employeeForm.getRawValue();
    const employee: EmployeeRow = {
      id: value.employeeId || `EMP-${this.employees.length + 1}`,
      name: `${value.firstName ?? ''} ${value.lastName ?? ''}`.trim(),
      email: value.email ?? '',
      role: value.jobRole ?? 'Receptionist',
      department: value.department ?? 'Reception',
      status: 'active',
      joinDate: value.joiningDate ?? 'N/A',
      shift: value.defaultShift ?? 'Morning',
      salary: Number(value.monthlySalary ?? 0),
      gender: value.gender ?? 'Other',
      phone: value.phone ?? '',
    };

    this.employees = [employee, ...this.employees];
    this.employeeForm.reset();
    this.activeDialog = null;
    this.activeTab = 'employees';
  }

  processPayroll(): void {
    this.payrollForm.markAllAsTouched();

    if (this.payrollForm.invalid) {
      return;
    }

    const selectedEmployee = this.employees.find(emp => emp.name === this.payrollForm.value.employee);
    const baseSalary = Number(this.payrollForm.value.baseSalary ?? 0);
    const bonuses = Number(this.payrollForm.value.bonuses ?? 0);
    const deductions = Number(this.payrollForm.value.deductions ?? 0);
    const netPay = baseSalary + bonuses - deductions;
    const month = this.payrollForm.value.month ?? 'January';
    const year = this.payrollForm.value.year ?? 2026;

    this.payrollHistory = [
      {
        employee: selectedEmployee?.name ?? 'Employee',
        period: `${month} ${year}`,
        datePaid: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        }),
        netPay,
        status: 'paid',
      },
      ...this.payrollHistory,
    ];

    this.payrollMessage = `Payroll processed for ${selectedEmployee?.name ?? 'employee'}.`;
    this.payrollForm.reset({
      year: year as number,
      baseSalary: 0,
      bonuses: 0,
      deductions: 0,
    });
    this.payrollPage = 1;
  }

  nextPayrollPage(): void {
    if (this.payrollPage < this.payrollTotalPages) {
      this.payrollPage += 1;
    }
  }

  previousPayrollPage(): void {
    if (this.payrollPage > 1) {
      this.payrollPage -= 1;
    }
  }

  goToPayrollPage(page: number): void {
    this.payrollPage = page;
  }

  getPayrollStatusLabel(status: PayrollStatus): string {
    return status === 'paid' ? 'paid' : 'pending';
  }

  getEmployeeStatusClass(status: EmployeeStatus): string {
    return status === 'on leave' ? 'on-leave' : status;
  }

  getErrorMessage(formName: 'employee' | 'payroll', controlName: string): string {
    const form = formName === 'employee' ? this.employeeForm : this.payrollForm;
    const control = (form as any).get(controlName);

    if (!control || !control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['email']) {
      return 'Enter a valid email address.';
    }

    if (control.errors['minlength']) {
      return 'Please enter more characters.';
    }

    if (control.errors['min']) {
      return 'Please enter a valid value.';
    }

    return 'Please correct this field.';
  }
}
