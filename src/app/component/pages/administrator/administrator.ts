import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

type AdminTab = 'hotel' | 'restaurant' | 'orders';
type RoomStatus = 'available' | 'occupied' | 'maintenance';

interface RoomRow {
  roomNo: string;
  type: string;
  floor: number;
  price: number;
  status: RoomStatus;
}

interface OrderRow {
  id: string;
  module: string;
  date: string;
  amount: number;
  status: string;
}

@Component({
  selector: 'app-administrator',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './administrator.html',
  styleUrl: './administrator.scss',
})
export class Administrator {
  readonly tabs: { value: AdminTab; label: string }[] = [
    { value: 'hotel', label: 'Hotel Management' },
    { value: 'restaurant', label: 'Restaurant Management' },
    { value: 'orders', label: 'Order History' },
  ];

  activeTab: AdminTab = 'hotel';
  activeDialog: 'room' | null = null;
  searchTerm = '';
  adminMessage = '';

  rooms: RoomRow[] = [
    { roomNo: '201', type: 'Standard', floor: 1, price: 2000, status: 'available' },
    { roomNo: '0035', type: 'Standard', floor: 1, price: 150, status: 'available' },
    { roomNo: '101', type: 'Suite', floor: 2, price: 140, status: 'available' },
    { roomNo: 'Room G11', type: 'Standard', floor: 4, price: 2500, status: 'available' },
    { roomNo: 'Room G1', type: 'Standard', floor: 1, price: 2500, status: 'available' },
  ];

  restaurantItems = [
    { name: 'Wine - Red', category: 'Drinks', price: 12, status: 'active' },
    { name: 'Grilled Chicken Salad', category: 'Starter', price: 350, status: 'active' },
    { name: 'Butter Chicken', category: 'Main Course', price: 450, status: 'active' },
  ];

  orders: OrderRow[] = [
    { id: 'ORD-102', module: 'Room Booking', date: 'Apr 01, 2026', amount: 2500, status: 'paid' },
    { id: 'ORD-101', module: 'Restaurant POS', date: 'Mar 29, 2026', amount: 708, status: 'pending' },
    { id: 'ORD-100', module: 'Billing', date: 'Mar 27, 2026', amount: 3835, status: 'paid' },
  ];

  readonly roomForm = this.fb.group({
    roomNo: ['', [Validators.required, Validators.minLength(1)]],
    type: ['Standard', Validators.required],
    floor: [1, [Validators.required, Validators.min(1)]],
    price: [0, [Validators.required, Validators.min(0)]],
    status: ['available' as RoomStatus, Validators.required],
  });

  constructor(private fb: FormBuilder) {}

  get filteredRooms(): RoomRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.rooms;
    return this.rooms.filter(room =>
      [room.roomNo, room.type, String(room.floor), String(room.price), room.status].join(' ').toLowerCase().includes(term),
    );
  }

  get totalRooms(): number {
    return this.rooms.length;
  }

  get availableRooms(): number {
    return this.rooms.filter(room => room.status === 'available').length;
  }

  get occupiedRooms(): number {
    return this.rooms.filter(room => room.status === 'occupied').length;
  }

  get maintenanceRooms(): number {
    return this.rooms.filter(room => room.status === 'maintenance').length;
  }

  setTab(tab: AdminTab): void {
    this.activeTab = tab;
  }

  openRoomDialog(): void {
    this.activeDialog = 'room';
    this.roomForm.reset({
      roomNo: '',
      type: 'Standard',
      floor: 1,
      price: 0,
      status: 'available',
    });
  }

  closeDialog(): void {
    this.activeDialog = null;
  }

  saveRoom(): void {
    this.roomForm.markAllAsTouched();
    if (this.roomForm.invalid) {
      return;
    }

    const value = this.roomForm.getRawValue();
    this.rooms = [
      {
        roomNo: value.roomNo ?? 'New Room',
        type: value.type ?? 'Standard',
        floor: Number(value.floor ?? 1),
        price: Number(value.price ?? 0),
        status: (value.status as RoomStatus) ?? 'available',
      },
      ...this.rooms,
    ];

    this.adminMessage = `Room ${value.roomNo} created successfully.`;
    this.activeDialog = null;
  }

  markRoomStatus(room: RoomRow, status: RoomStatus): void {
    room.status = status;
    this.adminMessage = `${room.roomNo} marked as ${status}.`;
  }

  getStatusLabel(status: RoomStatus): string {
    if (status === 'occupied') return 'occupied';
    if (status === 'maintenance') return 'maintenance';
    return 'available';
  }
}
