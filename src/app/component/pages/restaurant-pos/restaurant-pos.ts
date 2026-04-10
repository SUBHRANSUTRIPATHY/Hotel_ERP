import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

type PosView = 'grid' | 'orders';
type PosPanel = 'menu' | 'import' | 'settings' | null;
type MenuCategory = 'All' | 'Drinks' | 'Starter' | 'Main Course' | 'Dessert' | 'North Indian';
type TableCode = 'T1' | 'T2' | 'T3' | 'T4';

interface MenuItem {
  id: number;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  price: number;
  icon: string;
}

interface CartItem extends MenuItem {
  quantity: number;
}

@Component({
  selector: 'app-restaurant-pos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './restaurant-pos.html',
  styleUrl: './restaurant-pos.scss',
})
export class RestaurantPos {
  readonly categories: MenuCategory[] = ['All', 'Drinks', 'Starter', 'Main Course', 'Dessert', 'North Indian'];
  readonly tableOptions: TableCode[] = ['T1', 'T2', 'T3', 'T4'];
  readonly rowsPerPageOptions = [6, 9, 12];

  currentView: PosView = 'grid';
  activePanel: PosPanel = null;
  activeCategory: MenuCategory = 'All';
  searchTerm = '';
  selectedTable: TableCode = 'T1';
  rowsPerPage = 9;
  currentPage = 1;
  discount = 0;
  taxRate = 18;
  serviceCharge = 0;
  paymentMethod = 'Cash';
  orderMessage = '';

  menuItems: MenuItem[] = [
    { id: 1, name: 'Wine - Red', category: 'Drinks', price: 12, icon: 'wine-glass' },
    { id: 2, name: 'Soup', category: 'Drinks', price: 25, icon: 'mug-hot' },
    { id: 3, name: 'Burger Combo', category: 'Drinks', price: 200, icon: 'burger' },
    { id: 4, name: 'Garden Bowl', category: 'Drinks', price: 6565, icon: 'glass-water' },
    { id: 5, name: 'abc', category: 'Drinks', price: 200, icon: 'martini-glass-citrus' },
    { id: 6, name: 'Grilled Chicken Salad', category: 'Starter', price: 350, icon: 'leaf' },
    { id: 7, name: 'Butter Chicken', category: 'Main Course', price: 450, icon: 'drumstick-bite' },
    { id: 8, name: 'Chocolate Brownie', category: 'Dessert', price: 200, icon: 'cake-candles' },
    { id: 9, name: 'grill platter', category: 'Dessert', price: 2500, icon: 'ice-cream' },
    { id: 10, name: 'North Thali', category: 'North Indian', price: 420, icon: 'bowl-rice' },
    { id: 11, name: 'Mango Smoothie', category: 'Drinks', price: 180, icon: 'glass-water' },
    { id: 12, name: 'Iced Latte', category: 'Drinks', price: 160, icon: 'mug-hot' },
    { id: 13, name: 'Paneer Tikka', category: 'Starter', price: 320, icon: 'pepper-hot' },
    { id: 14, name: 'Veg Spring Rolls', category: 'Starter', price: 260, icon: 'spring-onion' },
    { id: 15, name: 'Chicken Biryani', category: 'Main Course', price: 480, icon: 'bowl-food' },
    { id: 16, name: 'Dal Tadka', category: 'North Indian', price: 240, icon: 'bowl-rice' },
    { id: 17, name: 'Tandoori Roti', category: 'North Indian', price: 40, icon: 'bread-slice' },
    { id: 18, name: 'Gulab Jamun', category: 'Dessert', price: 120, icon: 'cookie-bite' },
    { id: 19, name: 'Fruit Salad', category: 'Dessert', price: 180, icon: 'apple-whole' },
    { id: 20, name: 'Veg Pulao', category: 'Main Course', price: 260, icon: 'bowl-food' },
  ];

  cartItems: CartItem[] = [
    { id: 2, name: 'Soup', category: 'Drinks', price: 25, icon: 'coffee', quantity: 1 },
    { id: 6, name: 'Grilled Chicken Salad', category: 'Starter', price: 350, icon: 'salad', quantity: 1 },
    { id: 7, name: 'Butter Chicken', category: 'Main Course', price: 450, icon: 'utensils', quantity: 1 },
    { id: 8, name: 'Chocolate Brownie', category: 'Dessert', price: 200, icon: 'cake', quantity: 1 },
  ];

  readonly menuForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    category: ['', Validators.required],
    price: ['', [Validators.required, Validators.min(1)]],
    icon: ['utensils', Validators.required],
  });

  readonly importForm = this.fb.group({
    source: ['', Validators.required],
    fileName: ['', Validators.required],
  });

  readonly settingsForm = this.fb.group({
    taxRate: [this.taxRate, [Validators.required, Validators.min(0)]],
    serviceCharge: [this.serviceCharge, [Validators.required, Validators.min(0)]],
  });

  constructor(private fb: FormBuilder) {}

  get filteredMenuItems(): MenuItem[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.menuItems.filter(item => {
      const matchesCategory = this.activeCategory === 'All' || item.category === this.activeCategory;
      const matchesSearch =
        !term || [item.name, item.category, String(item.price)].join(' ').toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }

  get pagedMenuItems(): MenuItem[] {
    if (this.activeCategory === 'All') {
      return this.filteredMenuItems;
    }

    const start = (this.currentPage - 1) * this.rowsPerPage;
    return this.filteredMenuItems.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    if (this.activeCategory === 'All') {
      return 1;
    }

    return Math.max(1, Math.ceil(this.filteredMenuItems.length / this.rowsPerPage));
  }

  get totalItems(): number {
    return this.filteredMenuItems.length;
  }

  get cartCount(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  get subtotal(): number {
    return this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  get taxAmount(): number {
    return Math.round((this.subtotal * this.taxRate) / 100);
  }

  get serviceAmount(): number {
    return Math.round((this.subtotal * this.serviceCharge) / 100);
  }

  get total(): number {
    return this.subtotal - this.discount + this.taxAmount + this.serviceAmount;
  }

  setCategory(category: MenuCategory): void {
    this.activeCategory = category;
    this.currentPage = 1;
  }

  setPanel(panel: PosPanel): void {
    this.activePanel = this.activePanel === panel ? null : panel;
  }

  setView(view: PosView): void {
    this.currentView = view;
  }

  addToOrder(item: MenuItem): void {
    const existing = this.cartItems.find(cartItem => cartItem.id === item.id);

    if (existing) {
      existing.quantity += 1;
      return;
    }

    this.cartItems = [...this.cartItems, { ...item, quantity: 1 }];
  }

  increaseQuantity(item: CartItem): void {
    item.quantity += 1;
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity <= 1) {
      this.removeItem(item.id);
      return;
    }

    item.quantity -= 1;
  }

  removeItem(itemId: number): void {
    this.cartItems = this.cartItems.filter(item => item.id !== itemId);
  }

  clearCart(): void {
    this.cartItems = [];
    this.orderMessage = 'Order cleared.';
  }

  postToRoom(): void {
    this.orderMessage = `Order posted to room ${this.selectedTable}.`;
  }

  payNow(): void {
    this.orderMessage = `Payment of Rs ${this.total.toLocaleString()} completed using ${this.paymentMethod}.`;
  }

  saveMenuItem(): void {
    this.menuForm.markAllAsTouched();

    if (this.menuForm.invalid) {
      return;
    }

    const value = this.menuForm.getRawValue();
    this.menuItems = [
      {
        id: this.menuItems.length + 1,
        name: value.name ?? 'New Item',
        category: (value.category as Exclude<MenuCategory, 'All'>) ?? 'Drinks',
        price: Number(value.price ?? 0),
        icon: value.icon ?? 'utensils',
      },
      ...this.menuItems,
    ];

    this.menuForm.reset({ icon: 'utensils' });
    this.activePanel = null;
    this.currentPage = 1;
  }

  importMenu(): void {
    this.importForm.markAllAsTouched();

    if (this.importForm.invalid) {
      return;
    }

    this.orderMessage = `Imported menu from ${this.importForm.value.source}.`;
    this.importForm.reset();
    this.activePanel = null;
  }

  saveSettings(): void {
    this.settingsForm.markAllAsTouched();

    if (this.settingsForm.invalid) {
      return;
    }

    this.taxRate = Number(this.settingsForm.value.taxRate ?? 18);
    this.serviceCharge = Number(this.settingsForm.value.serviceCharge ?? 0);
    this.orderMessage = 'POS settings updated.';
    this.activePanel = null;
  }

  onRowsPerPageChange(): void {
    this.currentPage = 1;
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

  goToPage(page: number): void {
    this.currentPage = page;
  }

  get paginationPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get rowsRangeLabel(): string {
    const start = this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.rowsPerPage + 1;
    const end = Math.min(this.currentPage * this.rowsPerPage, this.totalItems);
    return `Showing ${start} to ${end} of ${this.totalItems} results`;
  }

  getMenuIconClass(icon: string): string {
    const map: Record<string, string> = {
      'wine-glass': 'fa-glass-cheers',
      'mug-hot': 'fa-mug-hot',
      coffee: 'fa-mug-hot',
      hamburger: 'fa-burger',
      burger: 'fa-burger',
      'glass-water': 'fa-glass-water',
      'martini-glass-citrus': 'fa-martini-glass-citrus',
      salad: 'fa-bowl-food',
      leaf: 'fa-leaf',
      utensils: 'fa-utensils',
      cake: 'fa-cake-candles',
      'cake-candles': 'fa-cake-candles',
      'ice-cream': 'fa-ice-cream',
      'plate-wheat': 'fa-bowl-rice',
      'bowl-food': 'fa-bowl-food',
      'drumstick-bite': 'fa-drumstick-bite',
      'pepper-hot': 'fa-pepper-hot',
      'spring-onion': 'fa-seedling',
      'bread-slice': 'fa-bread-slice',
      'cookie-bite': 'fa-cookie-bite',
      'apple-whole': 'fa-apple-whole',
    };

    return map[icon] ?? 'fa-utensils';
  }

  getErrorMessage(formName: 'menu' | 'import' | 'settings', controlName: string): string {
    const form =
      formName === 'menu' ? this.menuForm : formName === 'import' ? this.importForm : this.settingsForm;
    const control = (form as any).get(controlName);

    if (!control || !control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['minlength']) {
      return 'Please enter more characters.';
    }

    if (control.errors['min']) {
      return 'Please enter a positive value.';
    }

    return 'Please correct this field.';
  }
}
