import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

type ReportTab = 'overview' | 'revenue' | 'occupancy' | 'guest' | 'operations';
type ReportDialog = 'export' | 'schedule' | 'segment' | null;
type DateFilter = 'Today' | 'This Week' | 'This Month' | 'Custom Range';

interface KPI {
  title: string;
  value: string;
  note: string;
  tone: 'teal' | 'green' | 'amber' | 'red' | 'blue';
}

interface TrendPoint {
  label: string;
  value: number;
}

interface FinancePoint {
  label: string;
  revenue: number;
  expenses: number;
}

interface RevenueSource {
  name: string;
  value: number;
  color: string;
}

interface RoomMetric {
  roomType: string;
  occupied: number;
  total: number;
}

interface SegmentRow {
  segment: string;
  revenue: number;
  bookings: number;
  avgStay: string;
  growth: string;
}

interface ChannelRow {
  channel: string;
  bookings: number;
  revenue: number;
  conversion: number;
}

interface ActivityRow {
  title: string;
  date: string;
  metric: string;
  value: string;
  status: 'good' | 'warn' | 'critical';
}

@Component({
  selector: 'app-reports-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './reports-analytics.html',
  styleUrl: './reports-analytics.scss',
})
export class ReportsAnalytics {
  readonly dateFilters: DateFilter[] = ['Today', 'This Week', 'This Month', 'Custom Range'];
  readonly tabs: { value: ReportTab; label: string }[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'revenue', label: 'Revenue' },
    { value: 'occupancy', label: 'Occupancy' },
    { value: 'guest', label: 'Guest Insights' },
    { value: 'operations', label: 'Operations' },
  ];

  activeTab: ReportTab = 'overview';
  activeDialog: ReportDialog = null;
  dateFilter: DateFilter = 'This Month';
  searchTerm = '';
  compareEnabled = true;
  showForecast = true;
  reportMessage = '';
  hoveredFinanceIndex: number | null = null;

  readonly kpis: KPI[] = [
    { title: 'Total Revenue', value: '₹12.48L', note: '+18% vs last month', tone: 'green' },
    { title: 'Occupancy Rate', value: '84%', note: 'Average across all properties', tone: 'teal' },
    { title: 'Average Daily Rate', value: '₹4,920', note: '+6% vs last month', tone: 'blue' },
    { title: 'RevPAR', value: '₹4,133', note: 'Strong weekend performance', tone: 'amber' },
    { title: 'New Guests', value: '218', note: 'From 4 channels', tone: 'green' },
    { title: 'Cancelled Bookings', value: '12', note: 'Down 25% week over week', tone: 'red' },
  ];

  readonly monthlyFinance: FinancePoint[] = [
    { label: 'Jan', revenue: 42, expenses: 28 },
    { label: 'Feb', revenue: 38, expenses: 24 },
    { label: 'Mar', revenue: 44, expenses: 26 },
    { label: 'Apr', revenue: 52, expenses: 31 },
    { label: 'May', revenue: 49, expenses: 29 },
    { label: 'Jun', revenue: 57, expenses: 33 },
    { label: 'Jul', revenue: 61, expenses: 35 },
    { label: 'Aug', revenue: 58, expenses: 34 },
    { label: 'Sep', revenue: 54, expenses: 32 },
    { label: 'Oct', revenue: 63, expenses: 36 },
    { label: 'Nov', revenue: 68, expenses: 40 },
    { label: 'Dec', revenue: 72, expenses: 43 },
  ];

  readonly revenueSources: RevenueSource[] = [
    { name: 'Rooms', value: 58, color: '#20b2a6' },
    { name: 'Dining', value: 18, color: '#1f7cfe' },
    { name: 'Events', value: 12, color: '#ffb12a' },
    { name: 'Spa', value: 7, color: '#e35d6a' },
    { name: 'Others', value: 5, color: '#607087' },
  ];

  readonly roomMetrics: RoomMetric[] = [
    { roomType: 'Standard', occupied: 41, total: 50 },
    { roomType: 'Deluxe', occupied: 22, total: 28 },
    { roomType: 'Suite', occupied: 11, total: 14 },
    { roomType: 'Villa', occupied: 6, total: 8 },
  ];

  readonly segmentRows: SegmentRow[] = [
    { segment: 'Members', revenue: 428000, bookings: 164, avgStay: '2.8 nights', growth: '+14%' },
    { segment: 'Guests', revenue: 312000, bookings: 132, avgStay: '2.1 nights', growth: '+8%' },
    { segment: 'Events', revenue: 198000, bookings: 28, avgStay: '1.0 nights', growth: '+22%' },
    { segment: 'Corporate', revenue: 255000, bookings: 54, avgStay: '3.4 nights', growth: '+11%' },
  ];

  readonly channelRows: ChannelRow[] = [
    { channel: 'Direct', bookings: 148, revenue: 482000, conversion: 48 },
    { channel: 'OTA', bookings: 102, revenue: 364000, conversion: 34 },
    { channel: 'Travel Desk', bookings: 46, revenue: 171000, conversion: 29 },
    { channel: 'Referral', bookings: 18, revenue: 109000, conversion: 61 },
  ];

  readonly operations: ActivityRow[] = [
    { title: 'Housekeeping SLA', date: 'Today', metric: 'Completed rooms', value: '48 / 50', status: 'good' },
    { title: 'Maintenance Tickets', date: 'Today', metric: 'Open tickets', value: '4', status: 'warn' },
    { title: 'Front Desk Queue', date: 'Now', metric: 'Waiting guests', value: '2', status: 'good' },
    { title: 'Cancellation Watch', date: 'Today', metric: 'Cancelled bookings', value: '12', status: 'critical' },
  ];

  readonly exportForm = this.fb.group({
    format: ['xlsx', Validators.required],
    includeCharts: [true],
    includeForecast: [true],
    reportName: ['Reports Analytics Export', Validators.required],
  });

  readonly scheduleForm = this.fb.group({
    reportName: ['Monthly Performance', Validators.required],
    frequency: ['Monthly', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  readonly segmentForm = this.fb.group({
    segment: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor(private fb: FormBuilder) {}

  get filteredSegmentRows(): SegmentRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.segmentRows;
    return this.segmentRows.filter(row =>
      [row.segment, String(row.revenue), String(row.bookings), row.avgStay, row.growth].join(' ').toLowerCase().includes(term),
    );
  }

  get filteredChannelRows(): ChannelRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.channelRows;
    return this.channelRows.filter(row =>
      [row.channel, String(row.bookings), String(row.revenue), String(row.conversion)].join(' ').toLowerCase().includes(term),
    );
  }

  get filteredActivities(): ActivityRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.operations;
    return this.operations.filter(row =>
      [row.title, row.date, row.metric, row.value, row.status].join(' ').toLowerCase().includes(term),
    );
  }

  get totalRevenue(): number {
    return this.monthlyFinance.reduce((sum, point) => sum + point.revenue, 0);
  }

  get totalExpenses(): number {
    return this.monthlyFinance.reduce((sum, point) => sum + point.expenses, 0);
  }

  get occupancyRate(): number {
    const occupied = this.roomMetrics.reduce((sum, room) => sum + room.occupied, 0);
    const total = this.roomMetrics.reduce((sum, room) => sum + room.total, 0);
    return total ? Math.round((occupied / total) * 100) : 0;
  }

  get avgDailyRate(): number {
    return 4920;
  }

  get revPar(): number {
    return Math.round((this.avgDailyRate * this.occupancyRate) / 100);
  }

  get maxFinanceValue(): number {
    return Math.max(...this.monthlyFinance.map(point => Math.max(point.revenue, point.expenses)), 1);
  }

  get rowsRangeLabel(): string {
    return `Showing ${this.filteredSegmentRows.length} segments and ${this.filteredChannelRows.length} channels`;
  }

  setTab(tab: ReportTab): void {
    this.activeTab = tab;
  }

  openDialog(dialog: ReportDialog): void {
    this.activeDialog = dialog;
  }

  closeDialog(): void {
    this.activeDialog = null;
  }

  exportReport(): void {
    this.exportForm.markAllAsTouched();
    if (this.exportForm.invalid) {
      return;
    }

    const name = this.exportForm.value.reportName ?? 'Reports Analytics Export';
    const format = this.exportForm.value.format ?? 'xlsx';

    if (format === 'pdf') {
      this.downloadPdf(`${this.toFileName(name)}.pdf`, name);
    }

    this.reportMessage = `${name} prepared for download.`;
    this.activeDialog = null;
  }

  scheduleReport(): void {
    this.scheduleForm.markAllAsTouched();
    if (this.scheduleForm.invalid) {
      return;
    }

    this.reportMessage = `Scheduled ${this.scheduleForm.value.reportName} to ${this.scheduleForm.value.email}.`;
    this.activeDialog = null;
  }

  addSegment(): void {
    this.segmentForm.markAllAsTouched();
    if (this.segmentForm.invalid) {
      return;
    }

    this.reportMessage = `Saved segment ${this.segmentForm.value.segment}.`;
    this.activeDialog = null;
  }

  toggleCompare(): void {
    this.compareEnabled = !this.compareEnabled;
  }

  toggleForecast(): void {
    this.showForecast = !this.showForecast;
  }

  setHoveredFinanceIndex(index: number | null): void {
    this.hoveredFinanceIndex = index;
  }

  getBarHeight(value: number): number {
    return Math.max(4, Math.round((value / this.maxFinanceValue) * 100));
  }

  private downloadPdf(fileName: string, reportName: string): void {
    const lines = [
      reportName,
      `Date filter: ${this.dateFilter}`,
      `Compare: ${this.compareEnabled ? 'Yes' : 'No'}`,
      `Forecast: ${this.showForecast ? 'Yes' : 'No'}`,
      '',
      'Key Metrics',
      ...this.kpis.map(kpi => `${kpi.title}: ${kpi.value} (${kpi.note})`),
      '',
      'Revenue vs Expenses',
      ...this.monthlyFinance.map(point => `${point.label}: revenue ${point.revenue}, expenses ${point.expenses}`),
    ];

    const pdf = this.buildSimplePdf(lines);
    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private buildSimplePdf(lines: string[]): string {
    const body = this.escapePdfText(lines).map((line, index) => {
      const y = 740 - index * 16;
      return `${index === 0 ? 'BT /F1 18 Tf' : 'BT /F1 11 Tf'} 40 ${y} Td (${line}) Tj ET`;
    });

    const stream = body.join('\n');
    const contentLength = stream.length;

    const objects = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
      '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
      `5 0 obj << /Length ${contentLength} >> stream\n${stream}\nendstream endobj`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];

    for (const object of objects) {
      offsets.push(pdf.length);
      pdf += `${object}\n`;
    }

    const xrefPosition = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';

    for (let i = 1; i < offsets.length; i++) {
      pdf += `${offsets[i].toString().padStart(10, '0')} 00000 n \n`;
    }

    pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\n`;
    pdf += `startxref\n${xrefPosition}\n%%EOF`;
    return pdf;
  }

  private escapePdfText(lines: string[]): string[] {
    return lines.map(line =>
      line
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/[^\x20-\x7E]/g, ''),
    );
  }

  private toFileName(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
