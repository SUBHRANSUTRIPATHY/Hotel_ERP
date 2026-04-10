import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

type SettingsTab = 'general' | 'roles' | 'billing' | 'currency';

interface SettingsCard {
  title: string;
  value: string;
  note: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  readonly tabs: { value: SettingsTab; label: string; icon: string }[] = [
    { value: 'general', label: 'General', icon: '🏢' },
    { value: 'roles', label: 'Users & Roles', icon: '👥' },
    { value: 'billing', label: 'Billing', icon: '💳' },
    { value: 'currency', label: 'Currency', icon: '◌' },
  ];

  activeTab: SettingsTab = 'general';
  settingsMessage = '';

  readonly highlights: SettingsCard[] = [
    { title: 'Club Status', value: 'Active', note: 'System is online' },
    { title: 'Members', value: '128', note: 'Up 9 this month' },
    { title: 'Staff Accounts', value: '24', note: '3 pending approvals' },
    { title: 'Default Currency', value: 'INR', note: 'Primary billing currency' },
  ];

  readonly generalForm = this.fb.group({
    clubName: ['Richkay', [Validators.required, Validators.minLength(2)]],
    email: ['info@ticketscene.ca', [Validators.required, Validators.email]],
    phone: ['+1 519-489-4444', [Validators.required, Validators.minLength(8)]],
    currency: ['INR (₹)', Validators.required],
    timezone: ['Asia/Kolkata', Validators.required],
    address: ['Club House, Main Street', Validators.required],
  });

  readonly roles = [
    { name: 'Admin', permissions: 'Full access' },
    { name: 'Manager', permissions: 'Manage bookings and members' },
    { name: 'Reception', permissions: 'Front desk operations' },
    { name: 'Accountant', permissions: 'Billing and reports' },
  ];

  readonly billingPreferences = [
    'Invoice numbering sequence',
    'Auto-reminders before due date',
    'Tax inclusion on member bills',
    'Round-off enabled for cash payments',
  ];

  readonly currencyOptions = [
    { label: 'INR (₹)', value: 'INR' },
    { label: 'USD ($)', value: 'USD' },
    { label: 'AED (د.إ)', value: 'AED' },
    { label: 'EUR (€)', value: 'EUR' },
  ];

  constructor(private fb: FormBuilder) {}

  setTab(tab: SettingsTab): void {
    this.activeTab = tab;
  }

  saveGeneral(): void {
    this.generalForm.markAllAsTouched();
    if (this.generalForm.invalid) {
      return;
    }

    this.settingsMessage = `${this.generalForm.value.clubName} settings saved successfully.`;
  }
}
