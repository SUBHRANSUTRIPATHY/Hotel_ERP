import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

type RoomBookingView = 'grid' | 'calendar' | 'bookings';
type QuickPanel = 'room' | 'booking' | null;
type RoomStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';
type BookingStatus = 'cancelled' | 'checked-out' | 'confirmed';
type PaymentStatus = 'paid' | 'partial' | 'pending';

interface RoomCard {
  number: string;
  label: string;
  floor: number;
  rate: string;
  status: RoomStatus;
}

interface BookingRow {
  guest: string;
  email: string;
  room: string;
  checkIn: string;
  checkOut: string;
  status: BookingStatus;
  payment: PaymentStatus;
  amount: string;
}

interface GuestProfile {
  name: string;
  phone: string;
  email: string;
  idNumber: string;
  roomType: string;
  preferredRoom: string;
  amount: string;
}

interface CalendarCell {
  day: number;
  inMonth: boolean;
  bookings: number;
}

interface RoomFormValue {
  number: string;
  label: string;
  floor: string;
  rate: string;
  status: RoomStatus;
  capacity: string;
  amenities: string;
  description: string;
}

interface BookingFormValue {
  guestSearch: string;
  guest: string;
  email: string;
  phone: string;
  idNumber: string;
  checkIn: string;
  checkOut: string;
  roomType: string;
  room: string;
  adults: string;
  children: string;
  amount: string;
  payment: PaymentStatus;
  source: string;
  notes: string;
}

@Component({
  selector: 'app-room-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './room-booking.html',
  styleUrl: './room-booking.scss',
})
export class RoomBooking {
  readonly viewOptions: { value: RoomBookingView; label: string }[] = [
    { value: 'grid', label: 'Room Grid' },
    { value: 'calendar', label: 'Calendar' },
    { value: 'bookings', label: 'Bookings List' },
  ];

  readonly roomTypes = ['Standard', 'Deluxe', 'Suite', 'Family'];
  readonly capacityOptions = ['1 Guest', '2 Guests', '3 Guests', '4 Guests', '5 Guests'];
  readonly roomStatusOptions: RoomStatus[] = ['available', 'occupied', 'reserved', 'maintenance'];
  readonly bookingStatusOptions: BookingStatus[] = ['confirmed', 'checked-out', 'cancelled'];
  readonly paymentStatusOptions: PaymentStatus[] = ['paid', 'partial', 'pending'];
  readonly bookingSources = ['Website', 'Front Desk', 'Phone', 'Agent'];
  readonly adultOptions = ['1 Adult', '2 Adults', '3 Adults', '4 Adults'];
  readonly childrenOptions = ['0 Children', '1 Child', '2 Children', '3 Children'];
  readonly guestDirectory: GuestProfile[] = [
    {
      name: 'Amit Sharma',
      phone: '+1 555 100 2001',
      email: 'amit.sharma@example.com',
      idNumber: 'ID-1001',
      roomType: 'Suite',
      preferredRoom: 'Room 101',
      amount: 'Rs 2,500',
    },
    {
      name: 'Walid Shalaby',
      phone: '+1 555 100 2002',
      email: 'walid.shalaby@example.com',
      idNumber: 'ID-1002',
      roomType: 'Standard',
      preferredRoom: 'Room 201',
      amount: 'Rs 1,500',
    },
    {
      name: 'Benjamin Appiah',
      phone: '+1 555 100 2003',
      email: 'benjamin.appiah@example.com',
      idNumber: 'ID-1003',
      roomType: 'Deluxe',
      preferredRoom: 'Room G11',
      amount: 'Rs 2,000',
    },
  ];

  currentView: RoomBookingView = 'grid';
  activePanel: QuickPanel = null;
  searchTerm = '';
  bookingScope: 'all' | 'today' | 'custom' = 'all';
  statusFilter = 'All Status';
  selectedMonth = 'March 2026';

  rooms: RoomCard[] = [
    { number: 'Room 201', label: 'Standard', floor: 1, rate: 'Rs 2,000/night', status: 'available' },
    { number: 'Room 0035', label: 'Standard', floor: 1, rate: 'Rs 150/night', status: 'available' },
    { number: 'Room 101', label: 'Suite', floor: 2, rate: 'Rs 140/night', status: 'available' },
    { number: 'Room G11', label: 'Standard', floor: 4, rate: 'Rs 2,500/night', status: 'available' },
    { number: 'Room G1', label: 'Standard', floor: 1, rate: 'Rs 2,500/night', status: 'available' },
    { number: 'Room 102', label: 'Deluxe', floor: 1, rate: 'Rs 2,200/night', status: 'occupied' },
    { number: 'Room 103', label: 'Deluxe', floor: 1, rate: 'Rs 2,200/night', status: 'reserved' },
    { number: 'Room 104', label: 'Standard', floor: 1, rate: 'Rs 1,800/night', status: 'maintenance' },
    { number: 'Room 202', label: 'Suite', floor: 2, rate: 'Rs 3,500/night', status: 'occupied' },
    { number: 'Room 203', label: 'Suite', floor: 2, rate: 'Rs 3,500/night', status: 'reserved' },
    { number: 'Room 301', label: 'Family', floor: 3, rate: 'Rs 4,000/night', status: 'available' },
    { number: 'Room 302', label: 'Family', floor: 3, rate: 'Rs 4,000/night', status: 'occupied' },
    { number: 'Room 401', label: 'Premium Suite', floor: 4, rate: 'Rs 5,500/night', status: 'available' },
  ];

  bookings: BookingRow[] = [
    {
      guest: 'sss www',
      email: 'edd22@gmail.com',
      room: 'Room 0035',
      checkIn: 'Mar 06, 2026',
      checkOut: 'Mar 10, 2026',
      status: 'cancelled',
      payment: 'partial',
      amount: 'Rs 600',
    },
    {
      guest: 'Benjamin Appiah',
      email: 'admin@example.com',
      room: 'Room 0035',
      checkIn: 'Mar 02, 2026',
      checkOut: 'Mar 03, 2026',
      status: 'checked-out',
      payment: 'paid',
      amount: 'Rs 150',
    },
    {
      guest: 'Benjamin Appiah',
      email: 'admin@example.com',
      room: 'Room 201',
      checkIn: 'Feb 28, 2026',
      checkOut: 'Mar 13, 2026',
      status: 'checked-out',
      payment: 'pending',
      amount: 'Rs 26,000',
    },
    {
      guest: 'Testing Teseting',
      email: 'test@gmail.com',
      room: 'Room N/A',
      checkIn: 'Jan 31, 2026',
      checkOut: 'Feb 02, 2026',
      status: 'checked-out',
      payment: 'paid',
      amount: 'Rs 500',
    },
    {
      guest: 'Testing Teseting',
      email: 'test@gmail.com',
      room: 'Room N/A',
      checkIn: 'Feb 01, 2026',
      checkOut: 'Feb 05, 2026',
      status: 'checked-out',
      payment: 'paid',
      amount: 'Rs 1,000',
    },
  ];

  readonly roomForm = this.fb.group({
    number: ['', [Validators.required, Validators.minLength(2)]],
    label: ['', Validators.required],
    floor: ['', Validators.required],
    rate: ['', [Validators.required, Validators.minLength(2)]],
    status: ['available', Validators.required],
    capacity: ['2 Guests', Validators.required],
    amenities: ['', Validators.required],
    description: [''],
  });

  readonly bookingForm = this.fb.group({
    guestSearch: ['', Validators.required],
    guest: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    idNumber: ['', Validators.required],
    checkIn: ['', Validators.required],
    checkOut: ['', Validators.required],
    roomType: ['', Validators.required],
    room: ['', Validators.required],
    adults: ['2 Adults', Validators.required],
    children: ['0 Children', Validators.required],
    amount: ['', Validators.required],
    payment: ['pending', Validators.required],
    source: ['', Validators.required],
    notes: ['', Validators.required],
  });

  constructor(private fb: FormBuilder) {}

  setView(view: RoomBookingView): void {
    this.currentView = view;
    this.activePanel = null;
  }

  setPanel(panel: QuickPanel): void {
    this.activePanel = this.activePanel === panel ? null : panel;
  }

  searchGuestByPhone(): void {
    const rawQuery = String(this.bookingForm.value.guestSearch ?? '').trim();
    const query = rawQuery.toLowerCase();
    const digits = rawQuery.replace(/\D/g, '');

    if (!query) {
      this.bookingForm.patchValue({
        guest: '',
        email: '',
        phone: '',
        idNumber: '',
        roomType: '',
        room: '',
        amount: '',
      });
      return;
    }

    const match = this.guestDirectory.find(profile => {
      const phoneDigits = profile.phone.replace(/\D/g, '');
      return (
        profile.name.toLowerCase().includes(query) ||
        profile.email.toLowerCase().includes(query) ||
        profile.idNumber.toLowerCase().includes(query) ||
        profile.phone.toLowerCase().includes(query) ||
        (digits.length > 0 && phoneDigits.includes(digits))
      );
    });

    if (!match) {
      return;
    }

    this.bookingForm.patchValue({
      guest: match.name,
      email: match.email,
      phone: match.phone,
      idNumber: match.idNumber,
      roomType: match.roomType,
      room: match.preferredRoom,
      amount: match.amount,
    });
  }

  get filteredRooms(): RoomCard[] {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return this.rooms;
    }

    return this.rooms.filter(room =>
      [room.number, room.label, String(room.floor), room.rate, room.status].join(' ').toLowerCase().includes(term),
    );
  }

  get filteredBookings(): BookingRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    let rows = [...this.bookings];

    if (this.statusFilter !== 'All Status') {
      rows = rows.filter(row => this.getStatusLabel(row.status) === this.statusFilter);
    }

    if (term) {
      rows = rows.filter(row =>
        [row.guest, row.email, row.room, row.checkIn, row.checkOut, row.amount, row.status, row.payment]
          .join(' ')
          .toLowerCase()
          .includes(term),
      );
    }

    return rows;
  }

  get summaryCards() {
    return [
      { title: 'Available', value: this.rooms.filter(room => room.status === 'available').length, tone: 'available' },
      { title: 'Occupied', value: this.rooms.filter(room => room.status === 'occupied').length, tone: 'occupied' },
      { title: 'Reserved', value: this.rooms.filter(room => room.status === 'reserved').length, tone: 'reserved' },
      {
        title: 'Maintenance',
        value: this.rooms.filter(room => room.status === 'maintenance').length,
        tone: 'maintenance',
      },
    ];
  }

  get calendarGrid(): CalendarCell[] {
    const daysInMonth = 31;
    const previousMonthTail = 6;
    const totalCells = 42;
    const values: CalendarCell[] = [];

    for (let index = 0; index < totalCells; index++) {
      const dayNumber = index - previousMonthTail + 1;
      const inMonth = dayNumber > 0 && dayNumber <= daysInMonth;
      values.push({
        day: inMonth ? dayNumber : dayNumber <= 0 ? 25 + dayNumber : dayNumber - daysInMonth,
        inMonth,
        bookings: inMonth && [3, 6, 10, 14, 18, 22, 27].includes(dayNumber) ? 2 : inMonth ? 1 : 0,
      });
    }

    return values;
  }

  get roomCount(): number {
    return this.rooms.length;
  }

  get bookingCount(): number {
    return this.bookings.length;
  }

  get currentViewLabel(): string {
    return this.viewOptions.find(option => option.value === this.currentView)?.label ?? 'Room Grid';
  }

  onRoomSubmit(): void {
    this.roomForm.markAllAsTouched();

    if (this.roomForm.invalid) {
      return;
    }

    const value = this.roomForm.getRawValue() as RoomFormValue;
    this.rooms = [
      {
        number: value.number || 'Room',
        label: value.label || 'Standard',
        floor: Number(value.floor || 1),
        rate: value.rate || 'Rs 0/night',
        status: value.status || 'available',
      },
      ...this.rooms,
    ];

    this.roomForm.reset({
      status: 'available',
      capacity: '2 Guests',
      floor: '',
      label: '',
      number: '',
      rate: '',
      amenities: '',
      description: '',
    });
    this.activePanel = null;
  }

  onBookingSubmit(): void {
    this.bookingForm.markAllAsTouched();

    if (this.bookingForm.invalid) {
      return;
    }

    const value = this.bookingForm.getRawValue() as BookingFormValue;
    this.bookings = [
      {
        guest: value.guest || 'Guest',
        email: value.email || 'guest@example.com',
        room: value.room || 'Room N/A',
        checkIn: value.checkIn || 'Mar 01, 2026',
        checkOut: value.checkOut || 'Mar 02, 2026',
        status: 'confirmed',
        payment: value.payment || 'pending',
        amount: value.amount || 'Rs 0',
      },
      ...this.bookings,
    ];

    this.bookingForm.reset({
      payment: 'pending',
      adults: '2 Adults',
      children: '0 Children',
      source: '',
      guestSearch: '',
      guest: '',
      email: '',
      phone: '',
      idNumber: '',
      checkIn: '',
      checkOut: '',
      roomType: '',
      room: '',
      amount: '',
      notes: '',
    });
    this.activePanel = null;
  }

  getStatusLabel(status: BookingStatus): string {
    return status === 'checked-out' ? 'Checked-Out' : status === 'confirmed' ? 'Confirmed' : 'Cancelled';
  }

  getPaymentLabel(status: PaymentStatus): string {
    return status === 'paid' ? 'Paid' : status === 'partial' ? 'Partial' : 'Pending';
  }

  hasError(formName: 'room' | 'booking', controlName: string, errorName: string): boolean {
    const form = (formName === 'room' ? this.roomForm : this.bookingForm) as any;
    const control = form.get(controlName);
    return !!control && control.touched && control.hasError(errorName);
  }

  errorMessage(formName: 'room' | 'booking', controlName: string): string {
    const form = (formName === 'room' ? this.roomForm : this.bookingForm) as any;
    const control = form.get(controlName);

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
      return 'Enter a valid positive value.';
    }

    return 'Please correct this field.';
  }
}
