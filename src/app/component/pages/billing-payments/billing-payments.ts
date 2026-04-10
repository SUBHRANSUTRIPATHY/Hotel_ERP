import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

type BillingTab = 'invoices' | 'payments' | 'accounts';
type InvoiceStatus = 'paid' | 'pending' | 'overdue';
type InvoiceType = 'Spa' | 'Room Booking' | 'Membership' | 'Event';
type InvoiceAction = 'view' | 'export' | 'send' | 'record' | null;

interface InvoiceRow {
  invoice: string;
  member: string;
  memberId: string;
  type: InvoiceType;
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
}

interface PaymentRow {
  name: string;
  invoice: string;
  date: string;
  amount: number;
  method: string;
}

interface AccountRow {
  name: string;
  balance: number;
  status: 'clear' | 'due';
}

@Component({
  selector: 'app-billing-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './billing-payments.html',
  styleUrl: './billing-payments.scss',
})
export class BillingPayments {
  readonly tabs: { value: BillingTab; label: string }[] = [
    { value: 'invoices', label: 'Invoices' },
    { value: 'payments', label: 'Recent Payments' },
    { value: 'accounts', label: 'Pending Accounts' },
  ];

  readonly statusOptions = ['All Status', 'Paid', 'Pending', 'Overdue'];
  readonly rowsPerPageOptions = [6, 8, 10];
  readonly invoiceTypes: InvoiceType[] = ['Spa', 'Room Booking', 'Membership', 'Event'];
  readonly paymentMethods = ['Cash', 'Card', 'UPI', 'Bank Transfer'];

  activeTab: BillingTab = 'invoices';
  searchTerm = '';
  statusFilter = 'All Status';
  currentPage = 1;
  rowsPerPage = 8;
  activeRowMenu: string | null = null;
  activeDialog: 'invoice' | null = null;
  billingMessage = '';

  invoices: InvoiceRow[] = [
    { invoice: 'INV-008', member: 'Walid Shalaby', memberId: 'M002', type: 'Spa', amount: 3835, dueDate: '4/5/2026', status: 'pending' },
    { invoice: 'INV-007', member: 'sss www', memberId: 'G001', type: 'Room Booking', amount: 708, dueDate: '3/10/2026', status: 'pending' },
    { invoice: 'INV-006', member: 'Benjamin Appiah', memberId: 'G004', type: 'Room Booking', amount: 83910, dueDate: '2/17/2026', status: 'pending' },
    { invoice: 'INV-005', member: 'Amit Sharma', memberId: 'M001', type: 'Membership', amount: 708, dueDate: '2/17/2026', status: 'pending' },
    { invoice: 'INV-004', member: 'Amit Sharma', memberId: 'M001', type: 'Event', amount: 944, dueDate: '2/10/2026', status: 'pending' },
    { invoice: 'INV-003', member: 'Walid Shalaby', memberId: 'M002', type: 'Event', amount: 0, dueDate: '2/13/2026', status: 'paid' },
    { invoice: 'INV-002', member: 'Testing Teseting', memberId: 'G002', type: 'Room Booking', amount: 41667, dueDate: '2/5/2026', status: 'pending' },
    { invoice: 'INV-001', member: 'Amit Sharma', memberId: 'M001', type: 'Membership', amount: 35, dueDate: '1/9/2026', status: 'paid' },
  ];

  payments: PaymentRow[] = [
    { name: 'Walid Shalaby', invoice: 'INV-008', date: 'Apr 05, 2026', amount: 3835, method: 'Card' },
    { name: 'Amit Sharma', invoice: 'INV-001', date: 'Jan 09, 2026', amount: 35, method: 'UPI' },
    { name: 'Benjamin Appiah', invoice: 'INV-002', date: 'Feb 05, 2026', amount: 41667, method: 'Cash' },
  ];

  accounts: AccountRow[] = [
    { name: 'Walid Shalaby', balance: 3835, status: 'due' },
    { name: 'Amit Sharma', balance: 0, status: 'clear' },
    { name: 'Benjamin Appiah', balance: 83910, status: 'due' },
  ];

  readonly invoiceForm = this.fb.group({
    invoice: ['', Validators.required],
    member: ['', Validators.required],
    memberId: ['', Validators.required],
    type: ['Room Booking' as InvoiceType, Validators.required],
    amount: [0, [Validators.required, Validators.min(0)]],
    dueDate: ['', Validators.required],
    status: ['pending' as InvoiceStatus, Validators.required],
  });

  constructor(private fb: FormBuilder) {}

  get totalRevenue(): number {
    return this.invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  }

  get pendingPayments(): number {
    return this.invoices.filter(invoice => invoice.status === 'pending').reduce((sum, invoice) => sum + invoice.amount, 0);
  }

  get overdueAmount(): number {
    return this.invoices.filter(invoice => invoice.status === 'overdue').reduce((sum, invoice) => sum + invoice.amount, 0);
  }

  get todayCollections(): number {
    return this.payments.reduce((sum, payment) => sum + payment.amount, 0);
  }

  get filteredInvoices(): InvoiceRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    let rows = [...this.invoices];

    if (this.statusFilter !== 'All Status') {
      rows = rows.filter(invoice => this.getInvoiceStatusLabel(invoice.status) === this.statusFilter);
    }

    if (term) {
      rows = rows.filter(invoice =>
        [invoice.invoice, invoice.member, invoice.memberId, invoice.type, String(invoice.amount), invoice.dueDate, invoice.status]
          .join(' ')
          .toLowerCase()
          .includes(term),
      );
    }

    return rows;
  }

  get pagedInvoices(): InvoiceRow[] {
    const start = (this.currentPage - 1) * this.rowsPerPage;
    return this.filteredInvoices.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredInvoices.length / this.rowsPerPage));
  }

  get paginationPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get rowsRangeLabel(): string {
    const start = this.filteredInvoices.length === 0 ? 0 : (this.currentPage - 1) * this.rowsPerPage + 1;
    const end = Math.min(this.currentPage * this.rowsPerPage, this.filteredInvoices.length);
    return `Showing ${start} to ${end} of ${this.filteredInvoices.length} results`;
  }

  get summaryCards() {
    return [
      { title: 'Total Revenue (MTD)', value: this.totalRevenue, note: '+18% from last month', tone: 'teal' },
      { title: 'Pending Payments', value: this.pendingPayments, note: '4 invoices pending', tone: 'amber' },
      { title: 'Overdue Amount', value: this.overdueAmount, note: '0 invoices overdue', tone: 'red' },
      { title: "Today\'s Collections", value: this.todayCollections, note: '3 transactions', tone: 'green' },
    ];
  }

  setTab(tab: BillingTab): void {
    this.activeTab = tab;
  }

  openInvoiceDialog(): void {
    this.activeDialog = 'invoice';
  }

  closeDialog(): void {
    this.activeDialog = null;
  }

  toggleRowMenu(invoice: string): void {
    this.activeRowMenu = this.activeRowMenu === invoice ? null : invoice;
  }

  closeRowMenu(): void {
    this.activeRowMenu = null;
  }

  addInvoice(): void {
    this.invoiceForm.markAllAsTouched();

    if (this.invoiceForm.invalid) {
      return;
    }

    const value = this.invoiceForm.getRawValue();
    const invoice: InvoiceRow = {
      invoice: value.invoice || `INV-${String(this.invoices.length + 1).padStart(3, '0')}`,
      member: value.member || 'New Member',
      memberId: value.memberId || 'N/A',
      type: (value.type as InvoiceType) || 'Room Booking',
      amount: Number(value.amount ?? 0),
      dueDate: value.dueDate || new Date().toLocaleDateString(),
      status: (value.status as InvoiceStatus) || 'pending',
    };

    this.invoices = [invoice, ...this.invoices];
    this.invoiceForm.reset({ type: 'Room Booking', status: 'pending', amount: 0 });
    this.activeDialog = null;
    this.currentPage = 1;
  }

  exportInvoices(): void {
    const columns = ['Invoice', 'Member', 'Member ID', 'Type', 'Amount', 'Due Date', 'Status'];
    const rows = this.filteredInvoices.map(invoice => [
      invoice.invoice,
      invoice.member,
      invoice.memberId,
      invoice.type,
      invoice.amount,
      invoice.dueDate,
      this.getInvoiceStatusLabel(invoice.status),
    ]);

    this.downloadXlsx('billing-invoices.xlsx', 'Invoices', columns, rows);
    this.billingMessage = 'Invoices exported to XLSX.';
  }

  handleRowAction(invoice: InvoiceRow, action: 'view' | 'export' | 'send' | 'record'): void {
    if (action === 'export') {
      this.downloadXlsx(
        `${invoice.invoice}.xlsx`,
        'Invoice',
        ['Invoice', 'Member', 'Member ID', 'Type', 'Amount', 'Due Date', 'Status'],
        [[invoice.invoice, invoice.member, invoice.memberId, invoice.type, invoice.amount, invoice.dueDate, this.getInvoiceStatusLabel(invoice.status)]],
      );
      this.billingMessage = `${invoice.invoice} exported to XLSX.`;
      this.closeRowMenu();
      return;
    }

    if (action === 'send') {
      this.billingMessage = `${invoice.invoice} sent to ${invoice.member}.`;
    } else if (action === 'record') {
      this.billingMessage = `Payment recorded for ${invoice.invoice}.`;
    } else {
      this.billingMessage = `Viewing ${invoice.invoice}.`;
    }

    this.closeRowMenu();
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage += 1;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage -= 1;
    }
  }

  getInvoiceStatusLabel(status: InvoiceStatus): string {
    return status === 'paid' ? 'Paid' : status === 'overdue' ? 'Overdue' : 'Pending';
  }

  getInvoiceStatusClass(status: InvoiceStatus): string {
    return status;
  }

  getMenuStatusClass(status: InvoiceStatus): string {
    return status;
  }

  getErrorMessage(controlName: string): string {
    const control = (this.invoiceForm as any).get(controlName);

    if (!control || !control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['min']) {
      return 'Please enter a valid amount.';
    }

    return 'Please correct this field.';
  }

  private downloadXlsx(fileName: string, sheetName: string, headers: string[], rows: (string | number)[][]): void {
    const sheetXml = this.buildSheetXml(headers, rows);
    const files = [
      { path: '[Content_Types].xml', content: this.buildContentTypesXml() },
      { path: '_rels/.rels', content: this.buildRootRelsXml() },
      { path: 'docProps/app.xml', content: this.buildAppXml(sheetName) },
      { path: 'docProps/core.xml', content: this.buildCoreXml() },
      { path: 'xl/workbook.xml', content: this.buildWorkbookXml(sheetName) },
      { path: 'xl/_rels/workbook.xml.rels', content: this.buildWorkbookRelsXml() },
      { path: 'xl/worksheets/sheet1.xml', content: sheetXml },
    ];

    const zip = this.createZip(files);
    const blob = new Blob([zip], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private buildSheetXml(headers: string[], rows: (string | number)[][]): string {
    const columns = [headers, ...rows];
    const xmlRows = columns
      .map((row, index) => {
        const cells = row
          .map((value, cellIndex) => {
            const cellRef = this.cellRef(cellIndex, index + 1);
            if (typeof value === 'number') {
              return `<c r="${cellRef}"><v>${value}</v></c>`;
            }
            return `<c r="${cellRef}" t="inlineStr"><is><t>${this.escapeXml(String(value))}</t></is></c>`;
          })
          .join('');

        return `<row r="${index + 1}">${cells}</row>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${xmlRows}</sheetData>
</worksheet>`;
  }

  private buildContentTypesXml(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;
  }

  private buildRootRelsXml(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  }

  private buildWorkbookXml(sheetName: string): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${this.escapeXml(sheetName)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;
  }

  private buildWorkbookRelsXml(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`;
  }

  private buildAppXml(sheetName: string): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
  xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>OpenAI Codex</Application>
  <HeadingPairs>
    <vt:vector size="2" baseType="variant">
      <vt:variant><vt:lpstr>Worksheets</vt:lpstr></vt:variant>
      <vt:variant><vt:i4>1</vt:i4></vt:variant>
    </vt:vector>
  </HeadingPairs>
  <TitlesOfParts>
    <vt:vector size="1" baseType="lpstr">
      <vt:lpstr>${this.escapeXml(sheetName)}</vt:lpstr>
    </vt:vector>
  </TitlesOfParts>
</Properties>`;
  }

  private buildCoreXml(): string {
    const now = new Date().toISOString();
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:dcterms="http://purl.org/dc/terms/"
  xmlns:dcmitype="http://purl.org/dc/dcmitype/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:creator>OpenAI Codex</dc:creator>
  <cp:lastModifiedBy>OpenAI Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`;
  }

  private createZip(files: { path: string; content: string }[]): Uint8Array {
    const encoder = new TextEncoder();
    const localChunks: number[] = [];
    const centralChunks: number[] = [];
    let offset = 0;

    for (const file of files) {
      const data = encoder.encode(file.content);
      const nameBytes = encoder.encode(file.path);
      const crc = this.crc32(data);
      const localHeader = this.writeUint8Array([
        0x50, 0x4b, 0x03, 0x04,
        20, 0, 0, 0, 0, 0,
        0, 0, 0, 0,
        crc & 0xff, (crc >>> 8) & 0xff, (crc >>> 16) & 0xff, (crc >>> 24) & 0xff,
        data.length & 0xff, (data.length >>> 8) & 0xff, (data.length >>> 16) & 0xff, (data.length >>> 24) & 0xff,
        data.length & 0xff, (data.length >>> 8) & 0xff, (data.length >>> 16) & 0xff, (data.length >>> 24) & 0xff,
        nameBytes.length & 0xff, (nameBytes.length >>> 8) & 0xff,
        0, 0,
      ]);

      localChunks.push(...localHeader, ...nameBytes, ...data);

      const centralHeader = this.writeUint8Array([
        0x50, 0x4b, 0x01, 0x02,
        20, 0, 20, 0, 0, 0, 0, 0,
        0, 0, 0, 0,
        crc & 0xff, (crc >>> 8) & 0xff, (crc >>> 16) & 0xff, (crc >>> 24) & 0xff,
        data.length & 0xff, (data.length >>> 8) & 0xff, (data.length >>> 16) & 0xff, (data.length >>> 24) & 0xff,
        data.length & 0xff, (data.length >>> 8) & 0xff, (data.length >>> 16) & 0xff, (data.length >>> 24) & 0xff,
        nameBytes.length & 0xff, (nameBytes.length >>> 8) & 0xff,
        0, 0, 0, 0, 0, 0,
        0, 0, 0, 0,
        offset & 0xff, (offset >>> 8) & 0xff, (offset >>> 16) & 0xff, (offset >>> 24) & 0xff,
      ]);

      centralChunks.push(...centralHeader, ...nameBytes);
      offset += localHeader.length + nameBytes.length + data.length;
    }

    const centralDirOffset = localChunks.length;
    const centralSize = centralChunks.length;
    const eocd = this.writeUint8Array([
      0x50, 0x4b, 0x05, 0x06,
      0, 0, 0, 0,
      files.length & 0xff, (files.length >>> 8) & 0xff,
      files.length & 0xff, (files.length >>> 8) & 0xff,
      centralSize & 0xff, (centralSize >>> 8) & 0xff, (centralSize >>> 16) & 0xff, (centralSize >>> 24) & 0xff,
      centralDirOffset & 0xff, (centralDirOffset >>> 8) & 0xff, (centralDirOffset >>> 16) & 0xff, (centralDirOffset >>> 24) & 0xff,
      0, 0,
    ]);

    return new Uint8Array([...localChunks, ...centralChunks, ...eocd]);
  }

  private crc32(bytes: Uint8Array): number {
    let crc = ~0;

    for (const byte of bytes) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) {
        crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
      }
    }

    return ~crc >>> 0;
  }

  private writeUint8Array(values: number[]): number[] {
    return values.map(value => value & 0xff);
  }

  private cellRef(columnIndex: number, rowIndex: number): string {
    let column = columnIndex + 1;
    let result = '';

    while (column > 0) {
      const remainder = (column - 1) % 26;
      result = String.fromCharCode(65 + remainder) + result;
      column = Math.floor((column - remainder - 1) / 26);
    }

    return `${result}${rowIndex}`;
  }

  private escapeXml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}
