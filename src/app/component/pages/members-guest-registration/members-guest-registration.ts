import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

type RegistrationMode = 'member' | 'guest';

@Component({
  selector: 'app-members-guest-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './members-guest-registration.html',
  styleUrl: './members-guest-registration.scss',
})
export class MembersGuestRegistration {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly registrationMode: RegistrationMode = this.resolveMode();

  readonly genderOptions = ['Male', 'Female', 'Other'];
  readonly idTypeOptions = ['Aadhaar', 'Passport', 'Driving License', 'National ID'];
  readonly nationalityOptions = ['Indian', 'Emirati', 'Saudi', 'Other'];
  readonly memberTierOptions = ['Silver', 'Gold', 'VIP', 'Platinum'];
  readonly duesStatusOptions = ['Clear', 'Pending', 'Overdue'];
  readonly guestTypeOptions = ['Business', 'Family', 'VIP Guest', 'Walk-in'];
  readonly roomNumbers = ['101', '102', '103', '201', '202', '203', '301', '302'];

  submitted = false;
  savedSummary: Record<string, unknown> | null = null;
  savedName = '';

  readonly registrationForm = this.createForm(this.registrationMode);

  private createForm(mode: RegistrationMode) {
    const commonFields = {
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
      gender: ['', Validators.required],
      dob: ['', Validators.required],
      nationality: ['', Validators.required],
      address: ['', [Validators.required, Validators.minLength(5)]],
      city: ['', Validators.required],
      state: ['', Validators.required],
      postalCode: ['', [Validators.required, Validators.pattern(/^[0-9]{5,6}$/)]],
      idType: ['', Validators.required],
      idNumber: ['', [Validators.required, Validators.minLength(4)]],
      emergencyName: ['', [Validators.required, Validators.minLength(2)]],
      emergencyPhone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
      notes: ['', Validators.required],
    };

    const memberFields =
      mode === 'member'
        ? {
            memberId: ['', [Validators.required, Validators.minLength(4)]],
            membershipTier: ['', Validators.required],
            joinDate: ['', Validators.required],
            duesStatus: ['', Validators.required],
          }
        : {
            guestId: ['', [Validators.required, Validators.minLength(4)]],
            visitDate: ['', Validators.required],
            checkoutDate: ['', Validators.required],
            roomNumber: ['', Validators.required],
            guestType: ['', Validators.required],
            hostName: ['', Validators.required],
            guestCount: ['', [Validators.required, Validators.min(1)]],
          };

    return this.fb.group({
      ...commonFields,
      ...memberFields,
    });
  }

  private resolveMode(): RegistrationMode {
    const type = this.route.snapshot.paramMap.get('type');

    if (type === 'guest' || type === 'member') {
      return type;
    }

    void this.router.navigate(['/pages/members-guest']);
    return 'member';
  }

  get mode(): RegistrationMode {
    return this.registrationMode;
  }

  get modeLabel(): string {
    return this.registrationMode === 'member' ? 'Member' : 'Guest';
  }

  get pageTitle(): string {
    return this.registrationMode === 'member' ? 'Member Registration' : 'Guest Registration';
  }

  get pageDescription(): string {
    return this.registrationMode === 'member'
      ? 'Capture a complete member profile with required validation on every field.'
      : 'Capture a complete guest profile with required validation on every field.';
  }

  get formControls(): Record<string, AbstractControl> {
    return this.registrationForm.controls as Record<string, AbstractControl>;
  }

  get memberSummaryItems() {
    if (this.registrationMode === 'member') {
      return [
        { label: 'Membership', value: 'Gold' },
        { label: 'Status', value: 'Active' },
        { label: 'Balance', value: 'Clear' },
      ];
    }

    return [
      { label: 'Visit Type', value: 'VIP Guest' },
      { label: 'Room', value: '301' },
      { label: 'Duration', value: '1 Night' },
    ];
  }

  submit(): void {
    this.submitted = false;
    this.registrationForm.markAllAsTouched();

    if (this.registrationForm.invalid) {
      return;
    }

    this.savedSummary = {
      mode: this.registrationMode,
      ...this.registrationForm.getRawValue(),
    };
    this.savedName = `${this.registrationForm.value.firstName ?? ''} ${
      this.registrationForm.value.lastName ?? ''
    }`.trim();
    this.submitted = true;
  }

  cancel(): void {
    void this.router.navigate(['/pages/members-guest']);
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.registrationForm.get(controlName);
    return !!control && control.touched && control.hasError(errorName);
  }

  errorMessage(controlName: string): string {
    const control = this.registrationForm.get(controlName);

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
      return 'Please enter at least the minimum number of characters.';
    }

    if (control.errors['pattern']) {
      return 'Please enter a valid value.';
    }

    if (control.errors['min']) {
      return 'The value must be greater than zero.';
    }

    return 'Please correct this field.';
  }
}
