import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DashboardSummaryCardComponent } from './components/dashboard-summary-card/dashboard-summary-card';

type RevenuePeriodKey = 'week' | 'month' | 'year';
type Trend = 'up' | 'down';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardSummaryCardComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  constructor(private router: Router) {}

  summaryCards = [
    {
      title: 'Room Occupancy',
      value: '0%',
      subtitle: '2.1% vs last week',
      trend: 'down' as Trend,
      icon: 'bed',
      emoji: '\u{1F3E8}',
      tone: 'tone-2',
    },
    {
      title: "Today\'s Sales",
      value: 'Rs 0',
      subtitle: '12.5% vs yesterday',
      trend: 'up' as Trend,
      icon: 'dollar-sign',
      emoji: '\u{1F4B5}',
      tone: 'tone-1',
    },
    {
      title: 'Pending Payments',
      value: 'Rs 39,161',
      subtitle: '8.1% vs last week',
      trend: 'down' as Trend,
      icon: 'credit-card',
      emoji: '\u{1F4B3}',
      tone: 'tone-3',
    },
    {
      title: 'Active Members',
      value: '3',
      subtitle: '2.4% this month',
      trend: 'up' as Trend,
      icon: 'users',
      emoji: '\u{1F465}',
      tone: 'tone-4',
    },
  ];

  revenuePeriod: RevenuePeriodKey = 'year';
  hoveredRevenueIndex: number | null = null;
  revenuePeriodOptions: Array<{ key: RevenuePeriodKey; label: string }> = [
    { key: 'week', label: 'Last Week' },
    { key: 'month', label: 'This Month' },
    { key: 'year', label: 'Last Year' },
  ];

  revenueData: Record<
    RevenuePeriodKey,
    {
      title: string;
      subtitle: string;
      categories: string[];
      roomBookings: number[];
      restaurantSales: number[];
      roomLabel: string;
      restaurantLabel: string;
      tooltipLabel: string;
    }
  > = {
    week: {
      title: 'Weekly Revenue',
      subtitle: 'Room bookings vs Restaurant sales',
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      roomBookings: [12, 18, 14, 21, 17, 28, 32],
      restaurantSales: [8, 12, 10, 16, 15, 22, 26],
      roomLabel: 'Room Bookings',
      restaurantLabel: 'Restaurant Sales',
      tooltipLabel: 'This week',
    },
    month: {
      title: 'Monthly Revenue',
      subtitle: 'Room bookings vs Restaurant sales',
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      roomBookings: [18, 25, 21, 32, 28, 40],
      restaurantSales: [14, 17, 16, 24, 23, 31],
      roomLabel: 'Room Bookings',
      restaurantLabel: 'Restaurant Sales',
      tooltipLabel: 'This month',
    },
    year: {
      title: 'Yearly Revenue',
      subtitle: 'Room bookings vs Restaurant sales',
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      roomBookings: [10, 18, 15, 32, 28, 35, 31, 26, 22, 29, 12, 40],
      restaurantSales: [8, 15, 12, 26, 24, 27, 28, 24, 18, 23, 10, 34],
      roomLabel: 'Room Bookings',
      restaurantLabel: 'Restaurant Sales',
      tooltipLabel: 'Last year',
    },
  };

  occupancy = {
    title: 'Room Occupancy',
    subtitle: 'Current status',
    centerLabel: 'Total Occupancy',
    values: [
      { label: 'Occupied', value: 0, tone: 'occupancy-occupied' },
      { label: 'Reserved', value: 0, tone: 'occupancy-reserved' },
      { label: 'Available', value: 100, tone: 'occupancy-available' },
    ],
  };
  selectedOccupancyIndex = 0;

  recentActivity = [
    {
      title: 'Restaurant Order',
      detail: 'Order ORD-0126 - Rs 8026.36',
      time: '2 min ago',
      emoji: '\u{1F37D}\u{FE0F}',
      tone: 'activity-order',
    },
    {
      title: 'Restaurant Order',
      detail: 'Order ORD-0125 - Rs 236',
      time: '4 days ago',
      emoji: '\u{1F37D}\u{FE0F}',
      tone: 'activity-order',
    },
    {
      title: 'Restaurant Order',
      detail: 'Order ORD-0124 - Rs 11,493.2',
      time: '4 days ago',
      emoji: '\u{1F37D}\u{FE0F}',
      tone: 'activity-order',
    },
    {
      title: 'New Member',
      detail: 'Mohamed Ghareeb joined',
      time: '25 days ago',
      emoji: '\u{1F464}',
      tone: 'activity-member',
    },
    {
      title: 'New Room Booking',
      detail: 'Room 0035 booked',
      time: '25 days ago',
      emoji: '\u{1F3E8}',
      tone: 'activity-booking',
    },
  ];

  quickActions = [
    {
      title: 'New Booking',
      icon: 'bed',
      emoji: '\u{1F6CF}\u{FE0F}',
      tone: 'action-booking',
      route: '/pages/room-booking',
    },
    {
      title: 'Add Member',
      icon: 'users',
      emoji: '\u{1F465}',
      tone: 'action-member',
      route: '/pages/members-guest',
    },
    {
      title: 'POS Order',
      icon: 'dollar-sign',
      emoji: '\u{1F9FE}',
      tone: 'action-pos',
      route: '/pages/restaurant-pos',
    },
    {
      title: 'View Reports',
      icon: 'bar-chart-2',
      emoji: '\u{1F4CA}',
      tone: 'action-reports',
      route: '/pages/reports-analytics',
    },
  ];

  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  setRevenuePeriod(period: RevenuePeriodKey | string) {
    if (period === 'week' || period === 'month' || period === 'year') {
      this.revenuePeriod = period;
    }
  }

  get revenueChart() {
    return this.revenueData[this.revenuePeriod];
  }

  get revenueTotals() {
    const roomTotal = this.revenueChart.roomBookings.reduce((sum, value) => sum + value, 0);
    const restaurantTotal = this.revenueChart.restaurantSales.reduce((sum, value) => sum + value, 0);

    return {
      roomTotal,
      restaurantTotal,
      total: roomTotal + restaurantTotal,
      winner: roomTotal >= restaurantTotal ? 'Room Bookings' : 'Restaurant Sales',
      difference: Math.abs(roomTotal - restaurantTotal),
      roomShare: roomTotal + restaurantTotal ? Math.round((roomTotal / (roomTotal + restaurantTotal)) * 100) : 0,
      restaurantShare: roomTotal + restaurantTotal ? Math.round((restaurantTotal / (roomTotal + restaurantTotal)) * 100) : 0,
    };
  }

  get selectedOccupancy() {
    return this.occupancy.values[this.selectedOccupancyIndex] ?? this.occupancy.values[0];
  }

  get occupancyChartBackground(): string {
    const percent = this.selectedOccupancy?.value ?? 0;
    const tone = this.selectedOccupancy?.tone ?? 'occupancy-occupied';
    const colorMap: Record<string, string> = {
      'occupancy-occupied': '#20b9a8',
      'occupancy-reserved': '#f59e0b',
      'occupancy-available': '#e5eaf1',
    };
    const fill = colorMap[tone] ?? '#20b9a8';
    return `conic-gradient(${fill} 0 ${percent}%, #e9edf3 ${percent}% 100%)`;
  }

  setOccupancySelection(index: number): void {
    this.selectedOccupancyIndex = index;
  }

  getChartMax(): number {
    const room = this.revenueChart.roomBookings;
    const restaurant = this.revenueChart.restaurantSales;
    return Math.max(...room, ...restaurant, 1);
  }

  getChartTicks(): number[] {
    const max = this.getChartMax();
    return [0.25, 0.5, 0.75, 1].map(step => Math.round(max * step));
  }

  getBarHeight(value: number): string {
    const max = this.getChartMax();
    return `${Math.max((value / max) * 100, 8)}%`;
  }

  getTooltipCategory(index: number): string {
    return this.revenueChart.categories[index] ?? '';
  }

  getTooltipRoom(index: number): number {
    return this.revenueChart.roomBookings[index] ?? 0;
  }

  getTooltipRestaurant(index: number): number {
    return this.revenueChart.restaurantSales[index] ?? 0;
  }

  setHoveredRevenueIndex(index: number | null) {
    this.hoveredRevenueIndex = index;
  }

  getRevenueTooltipTop(value: number): string {
    return `${Math.max((value / this.getChartMax()) * 100, 8)}%`;
  }
}
