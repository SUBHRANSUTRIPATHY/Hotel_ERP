import { Injectable } from '@angular/core';

import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';

export interface Menu {
  headTitle1?: string;
  level?: number;
  path?: string;
  title?: string;
  icon?: string;
  type?: string;
  active?: boolean;
  id?: number;
  bookmark?: boolean;
  children?: Menu[];
  horizontalList?: boolean;
  items?: Menu[];
}

@Injectable({
  providedIn: 'root',
})
export class NavmenuService {
  public isDisplay!: boolean;
  public language: boolean = false;
  public isShow: boolean = false;
  public closeSidebar: boolean = false;

  MENUITEMS: Menu[] = [
    {
      headTitle1: 'General',
    },
    { level: 1, path: '/pages/dashboard', title: 'Dashboard', type: 'link', icon: 'home' },
    { level: 1, path: '/pages/members-guest', title: 'Members & Guests', type: 'link', icon: 'users' },
    { level: 1, path: '/pages/room-booking', title: 'Rooms & Bookings', type: 'link', icon: 'home' },
    { level: 1, path: '/pages/restaurant-pos', title: 'Restaurant POS', type: 'link', icon: 'shopping-cart' },
    { level: 1, path: '/pages/attendance-access', title: 'Attendance Access', type: 'link', icon: 'clock' },
    { level: 1, path: '/pages/staff-management', title: 'Staff Management', type: 'link', icon: 'user-check' },
    { level: 1, path: '/pages/billing-payments', title: 'Billing Payments', type: 'link', icon: 'credit-card' },
    { level: 1, path: '/pages/inventory-purchases', title: 'Inventory Purchases', type: 'link', icon: 'package' },
    { level: 1, path: '/pages/event-activity', title: 'Event Activity', type: 'link', icon: 'calendar' },
    { level: 1, path: '/pages/reports-analytics', title: 'Reports Analytics', type: 'link', icon: 'bar-chart' },
    { level: 1, path: '/pages/administrator', title: 'Administrator', type: 'link', icon: 'shield' },
    { level: 1, path: '/pages/settings', title: 'Settings', type: 'link', icon: 'settings' },
  ];

  item = new BehaviorSubject<Menu[]>(this.MENUITEMS);
}
