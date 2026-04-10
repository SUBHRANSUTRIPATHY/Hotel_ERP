import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormArray, FormBuilder, Validators } from '@angular/forms';

type InventoryTab = 'setup' | 'items' | 'categories' | 'orders' | 'vendors' | 'alerts';
type AdjustmentType = 'add' | 'remove';
type ItemStatus = 'good' | 'low' | 'out';
type PurchaseStatus = 'pending' | 'received' | 'partial';

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  stock: number;
  min: number;
  max: number;
  unitPrice: number;
  lastRestocked: string;
}

interface VendorCatalog {
  name: string;
  leadTime: string;
  items: { name: string; rate: number }[];
}

interface PurchaseOrderRow {
  po: string;
  vendor: string;
  deliveryDate: string;
  total: number;
  status: PurchaseStatus;
  items: number;
}

@Component({
  selector: 'app-inventory-purchases',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './inventory-purchases.html',
  styleUrl: './inventory-purchases.scss',
})
export class InventoryPurchases {
  readonly tabs: { value: InventoryTab; label: string }[] = [
    { value: 'setup', label: 'Inventory Setup' },
    { value: 'items', label: 'Items Master' },
    { value: 'categories', label: 'Categories' },
    { value: 'orders', label: 'Purchase Orders' },
    { value: 'vendors', label: 'Vendors' },
    { value: 'alerts', label: 'Low Stock Alerts' },
  ];

  readonly categories = ['All Categories', 'Toiletries', 'Kitchen', 'Beverages', 'Cleaning', 'Office Supplies'];
  readonly reasons = ['Stock count correction', 'Damaged goods', 'Returned items', 'Spoilage', 'New stock received'];
  readonly adjustmentTypes: { value: AdjustmentType; label: string }[] = [
    { value: 'add', label: 'Add Stock' },
    { value: 'remove', label: 'Remove Stock' },
  ];

  activeTab: InventoryTab = 'setup';
  activeDialog: 'adjustment' | 'order' | null = null;
  searchTerm = '';
  categoryFilter = 'All Categories';
  currentPage = 1;
  rowsPerPage = 10;
  inventoryMessage = '';

  inventoryItems: InventoryItem[] = [
    { id: 1, name: 'Soap', category: 'Toiletries', stock: 31, min: 5, max: 100, unitPrice: 10, lastRestocked: '3/17/2026' },
    { id: 2, name: 'Shampoo', category: 'Toiletries', stock: 12, min: 10, max: 80, unitPrice: 35, lastRestocked: '3/22/2026' },
    { id: 3, name: 'Tea Bags', category: 'Beverages', stock: 8, min: 12, max: 60, unitPrice: 6, lastRestocked: '3/18/2026' },
    { id: 4, name: 'Napkins', category: 'Cleaning', stock: 0, min: 10, max: 200, unitPrice: 1500, lastRestocked: 'N/A' },
    { id: 5, name: 'Dish Liquid', category: 'Cleaning', stock: 22, min: 15, max: 90, unitPrice: 48, lastRestocked: '3/25/2026' },
    { id: 6, name: 'Printer Paper', category: 'Office Supplies', stock: 18, min: 10, max: 120, unitPrice: 220, lastRestocked: '3/20/2026' },
  ];

  vendors: VendorCatalog[] = [
    {
      name: 'Fresh Mart Supplies',
      leadTime: '2-3 days',
      items: [
        { name: 'Soap', rate: 10 },
        { name: 'Shampoo', rate: 35 },
        { name: 'Napkins', rate: 1500 },
      ],
    },
    {
      name: 'Kitchen Pro',
      leadTime: '4-5 days',
      items: [
        { name: 'Tea Bags', rate: 6 },
        { name: 'Dish Liquid', rate: 48 },
        { name: 'Printer Paper', rate: 220 },
      ],
    },
    {
      name: 'Office Plus',
      leadTime: '3 days',
      items: [
        { name: 'Printer Paper', rate: 220 },
        { name: 'Napkins', rate: 1500 },
      ],
    },
  ];

  purchaseOrders: PurchaseOrderRow[] = [
    { po: 'PO-1001', vendor: 'Fresh Mart Supplies', deliveryDate: '4/4/2026', total: 1030, status: 'pending', items: 4 },
    { po: 'PO-1002', vendor: 'Kitchen Pro', deliveryDate: '4/8/2026', total: 3850, status: 'received', items: 3 },
    { po: 'PO-1003', vendor: 'Office Plus', deliveryDate: '4/11/2026', total: 1280, status: 'partial', items: 2 },
  ];

  readonly adjustmentForm = this.fb.group({
    itemId: [1, Validators.required],
    adjustmentType: ['add' as AdjustmentType, Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    reason: ['', Validators.required],
    notes: [''],
  });

  readonly purchaseOrderForm = this.fb.group({
    vendor: ['', Validators.required],
    deliveryDate: ['', Validators.required],
    notes: [''],
    items: this.fb.array([this.createOrderItemRow()]),
  });

  constructor(private fb: FormBuilder) {}

  get filteredItems(): InventoryItem[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.inventoryItems.filter(item => {
      const matchesCategory = this.categoryFilter === 'All Categories' || item.category === this.categoryFilter;
      const matchesSearch =
        !term ||
        [item.name, item.category, String(item.stock), String(item.unitPrice), item.lastRestocked]
          .join(' ')
          .toLowerCase()
          .includes(term);
      return matchesCategory && matchesSearch;
    });
  }

  get pagedItems(): InventoryItem[] {
    const start = (this.currentPage - 1) * this.rowsPerPage;
    return this.filteredItems.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredItems.length / this.rowsPerPage));
  }

  get rowsRangeLabel(): string {
    const start = this.filteredItems.length === 0 ? 0 : (this.currentPage - 1) * this.rowsPerPage + 1;
    const end = Math.min(this.currentPage * this.rowsPerPage, this.filteredItems.length);
    return `Showing ${start} to ${end} of ${this.filteredItems.length} results`;
  }

  goToPreviousPage(): void {
    this.currentPage = Math.max(1, this.currentPage - 1);
  }

  goToNextPage(): void {
    this.currentPage = Math.min(this.totalPages, this.currentPage + 1);
  }

  get totalItems(): number {
    return this.inventoryItems.length;
  }

  get lowStockItems(): number {
    return this.inventoryItems.filter(item => item.stock <= item.min).length;
  }

  get pendingOrders(): number {
    return this.purchaseOrders.filter(order => order.status === 'pending').length;
  }

  get monthSpend(): number {
    return this.purchaseOrders.reduce((sum, order) => sum + order.total, 0);
  }

  get orderSubtotal(): number {
    return this.orderItems.controls.reduce((sum, row) => {
      const quantity = Number(row.get('quantity')?.value ?? 0);
      const rate = Number(row.get('rate')?.value ?? 0);
      return sum + quantity * rate;
    }, 0);
  }

  get lowStockAlerts(): InventoryItem[] {
    return this.inventoryItems.filter(item => item.stock <= item.min);
  }

  get orderItems(): FormArray {
    return this.purchaseOrderForm.get('items') as FormArray;
  }

  get selectedVendor(): VendorCatalog | undefined {
    const vendor = this.purchaseOrderForm.value.vendor;
    return this.vendors.find(entry => entry.name === vendor);
  }

  get vendorItemOptions(): { name: string; rate: number }[] {
    return this.selectedVendor?.items ?? [];
  }

  get stockAdjustmentItemOptions(): InventoryItem[] {
    return this.inventoryItems;
  }

  get summaryCards() {
    return [
      {
        title: 'Total Items',
        value: this.totalItems,
        note: 'Across 6 categories',
        tone: 'teal',
        emoji: '\u{1F4E6}',
      },
      {
        title: 'Low Stock Items',
        value: this.lowStockItems,
        note: 'Needs reordering',
        tone: 'red',
        emoji: '\u{1F6A8}',
      },
      {
        title: 'Pending Orders',
        value: this.pendingOrders,
        note: 'Awaiting delivery',
        tone: 'amber',
        emoji: '\u{1F4E8}',
      },
      {
        title: 'This Month Spend',
        value: this.monthSpend,
        note: '+10% from last month',
        tone: 'green',
        emoji: '\u{1F4B0}',
      },
    ];
  }

  setTab(tab: InventoryTab): void {
    this.activeTab = tab;
  }

  openAdjustmentDialog(): void {
    this.activeDialog = 'adjustment';
    this.adjustmentForm.patchValue({
      itemId: this.inventoryItems[0]?.id ?? 1,
      adjustmentType: 'add',
      quantity: 1,
      reason: '',
      notes: '',
    });
  }

  openOrderDialog(): void {
    this.activeDialog = 'order';
    this.purchaseOrderForm.reset({
      vendor: '',
      deliveryDate: '',
      notes: '',
    });
    this.orderItems.clear();
    this.orderItems.push(this.createOrderItemRow());
  }

  closeDialog(): void {
    this.activeDialog = null;
  }

  createNewItemSuggestion(): void {
    this.inventoryMessage = 'Open your item master flow to create a new inventory item.';
  }

  saveAdjustment(): void {
    this.adjustmentForm.markAllAsTouched();
    if (this.adjustmentForm.invalid) {
      return;
    }

    const value = this.adjustmentForm.getRawValue();
    const item = this.inventoryItems.find(entry => entry.id === Number(value.itemId));
    if (!item) {
      return;
    }

    const qty = Number(value.quantity ?? 0);
    if (value.adjustmentType === 'add') {
      item.stock += qty;
    } else {
      item.stock = Math.max(0, item.stock - qty);
    }

    this.applyStockStatus(item);
    this.inventoryMessage = `${item.name} stock updated successfully.`;
    this.activeDialog = null;
  }

  savePurchaseOrder(): void {
    this.purchaseOrderForm.markAllAsTouched();
    if (this.purchaseOrderForm.invalid || this.orderItems.length === 0) {
      return;
    }

    const vendor = this.purchaseOrderForm.value.vendor ?? 'Vendor';
    const total = this.orderItems.controls.reduce((sum, control) => {
      const qty = Number(control.get('quantity')?.value ?? 0);
      const rate = Number(control.get('rate')?.value ?? 0);
      return sum + qty * rate;
    }, 0);

    const order: PurchaseOrderRow = {
      po: `PO-${String(this.purchaseOrders.length + 1001)}`,
      vendor,
      deliveryDate: this.purchaseOrderForm.value.deliveryDate ?? new Date().toLocaleDateString(),
      total,
      status: 'pending',
      items: this.orderItems.length,
    };

    this.purchaseOrders = [order, ...this.purchaseOrders];
    this.inventoryMessage = `${order.po} created successfully.`;
    this.activeDialog = null;
  }

  onVendorChange(): void {
    this.orderItems.controls.forEach(control => {
      control.patchValue({ item: '', rate: 0 }, { emitEvent: false });
    });
  }

  addOrderItemRow(): void {
    this.orderItems.push(this.createOrderItemRow());
  }

  removeOrderItemRow(index: number): void {
    if (this.orderItems.length === 1) {
      return;
    }
    this.orderItems.removeAt(index);
  }

  updateOrderRate(index: number): void {
    const row = this.orderItems.at(index);
    const itemName = row.get('item')?.value;
    const match = this.vendorItemOptions.find(item => item.name === itemName);
    row.patchValue({ rate: match?.rate ?? 0 }, { emitEvent: false });
  }

  getLineTotal(index: number): number {
    const row = this.orderItems.at(index);
    return Number(row.get('quantity')?.value ?? 0) * Number(row.get('rate')?.value ?? 0);
  }

  getStatusLabel(item: InventoryItem): string {
    if (item.stock <= 0) {
      return 'Out of Stock';
    }
    if (item.stock <= item.min) {
      return 'Low';
    }
    return 'Good';
  }

  getPurchaseStatusLabel(status: PurchaseStatus): string {
    if (status === 'received') return 'Received';
    if (status === 'partial') return 'Partial';
    return 'Pending';
  }

  getStockRatio(item: InventoryItem): number {
    return Math.min(100, Math.round((item.stock / Math.max(item.max, 1)) * 100));
  }

  private createOrderItemRow() {
    return this.fb.group({
      item: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      rate: [0, [Validators.required, Validators.min(0)]],
    });
  }

  private applyStockStatus(item: InventoryItem): void {
    if (item.stock <= 0) {
      return;
    }
    if (item.stock <= item.min) {
      return;
    }
  }
}
