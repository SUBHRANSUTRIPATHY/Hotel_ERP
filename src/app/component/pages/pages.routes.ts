import { Routes } from '@angular/router';
import { AttendanceAccess } from './attendance-access/attendance-access';
import { BillingPayments } from './billing-payments/billing-payments';
import { EventActivity } from './event-activity/event-activity';
import { Administrator } from './administrator/administrator';
import { InventoryPurchases } from './inventory-purchases/inventory-purchases';
import { ReportsAnalytics } from './reports-analytics/reports-analytics';
import { RestaurantPos } from './restaurant-pos/restaurant-pos';
import { StaffManagement } from './staff-management/staff-management';
import { Settings } from './settings/settings';

export const pages: Routes = [
  {
    path: '',
    children: [
      {
        path: 'sample-page1',
        loadComponent: () => import('./sample-page1/sample-page1').then(m => m.SamplePage1),
        data: {
          title: 'Hotel ERP Overview',
          breadcrumb: 'Hotel ERP Overview',
        },
      },
      {
        path: 'sample-page2',
        loadComponent: () => import('./sample-page2/sample-page2').then(m => m.SamplePage2),
        data: {
          title: 'Hotel ERP Modules',
          breadcrumb: 'Hotel ERP Modules',
        },
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard),
        data: {
          title: 'Dashboard',
          breadcrumb: 'Dashboard',
        },
      },
      {
        path: 'members-guest/register/:type',
        loadComponent: () =>
          import('./members-guest-registration/members-guest-registration').then(
            m => m.MembersGuestRegistration,
          ),
        data: {
          title: 'Registration',
          breadcrumb: 'Registration',
        },
      },
      {
        path: 'members-guest',
        loadComponent: () => import('./members-guest/members-guest').then(m => m.MembersGuest),
        data: {
          title: 'Members & Guests',
          breadcrumb: 'Members & Guests',
        },
      },
      {
        path: 'room-booking',
        loadComponent: () => import('./room-booking/room-booking').then(m => m.RoomBooking),
        data: {
          title: 'Rooms & Bookings',
          breadcrumb: 'Rooms & Bookings',
        },
      },
      {
        path: 'restaurant-pos',
        component: RestaurantPos,
        data: {
          title: 'Restaurant POS',
          breadcrumb: 'Restaurant POS',
        },
      },
      {
        path: 'attendance-access',
        component: AttendanceAccess,
        data: {
          title: 'Attendance Access',
          breadcrumb: 'Attendance Access',
        },
      },
      {
        path: 'staff-management',
        component: StaffManagement,
        data: {
          title: 'Staff Management',
          breadcrumb: 'Staff Management',
        },
      },
      {
        path: 'billing-payments',
        component: BillingPayments,
        data: {
          title: 'Billing Payments',
          breadcrumb: 'Billing Payments',
        },
      },
      {
        path: 'inventory-purchases',
        component: InventoryPurchases,
        data: {
          title: 'Inventory Purchases',
          breadcrumb: 'Inventory Purchases',
        },
      },
      {
        path: 'event-activity',
        component: EventActivity,
        data: {
          title: 'Event Activity',
          breadcrumb: 'Event Activity',
        },
      },
      {
        path: 'reports-analytics',
        component: ReportsAnalytics,
        data: {
          title: 'Reports Analytics',
          breadcrumb: 'Reports Analytics',
        },
      },
      {
        path: 'administrator',
        component: Administrator,
        data: {
          title: 'Administrator',
          breadcrumb: 'Administrator',
        },
      },
      {
        path: 'settings',
        component: Settings,
        data: {
          title: 'Settings',
          breadcrumb: 'Settings',
        },
      }
    ],
  },
];
