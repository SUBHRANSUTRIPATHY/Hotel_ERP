import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

type EventTab = 'upcoming' | 'activities' | 'bookings';
type EventDialog = 'types' | 'venues' | 'create' | null;
type EventStatus = 'open' | 'closed';

interface EventTypeRow {
  name: string;
  status: 'active' | 'inactive';
}

interface VenueRow {
  name: string;
  location: string;
  capacity: number;
}

interface EventCard {
  id: number;
  name: string;
  type: string;
  date: string;
  time: string;
  venue: string;
  capacity: number;
  booked: number;
  price: number;
  status: EventStatus;
  organizer: string;
}

interface ActivityRow {
  title: string;
  schedule: string;
  type: string;
  venue: string;
  capacity: number;
  booked: number;
  price: number;
  status: EventStatus;
}

interface BookingRow {
  event: string;
  attendee: string;
  date: string;
  amount: number;
  status: string;
}

@Component({
  selector: 'app-event-activity',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './event-activity.html',
  styleUrl: './event-activity.scss',
})
export class EventActivity {
  readonly tabs: { value: EventTab; label: string }[] = [
    { value: 'upcoming', label: 'Upcoming Events' },
    { value: 'activities', label: 'Regular Activities' },
    { value: 'bookings', label: 'Bookings' },
  ];

  activeTab: EventTab = 'upcoming';
  activeDialog: EventDialog = null;
  searchTerm = '';
  typeSearch = '';
  venueSearch = '';
  currentPage = 1;
  rowsPerPage = 6;
  activeRowMenu: number | null = null;
  activityMessage = '';

  eventTypes: EventTypeRow[] = [
    { name: 'Breakfast', status: 'active' },
    { name: 'City Tour', status: 'active' },
    { name: 'Concert', status: 'active' },
    { name: 'Dinner', status: 'active' },
    { name: 'Hi-Tea', status: 'active' },
    { name: 'Workshop', status: 'active' },
    { name: 'Party', status: 'active' },
  ];

  venues: VenueRow[] = [
    { name: 'Capital Banquet', location: 'Level II', capacity: 125 },
    { name: 'Paris Tour', location: 'Paris', capacity: 200 },
    { name: 'Seine Tour', location: 'Paris', capacity: 120 },
  ];

  events: EventCard[] = [
    {
      id: 1,
      name: 'Abc events',
      type: 'Lunch',
      date: 'Fri, 13 Feb',
      time: '00:43',
      venue: 'Paris tour',
      capacity: 50,
      booked: 7,
      price: 7,
      status: 'open',
      organizer: 'Club Admin',
    },
    {
      id: 2,
      name: 'test event',
      type: 'Concert',
      date: 'Thu, 19 Feb',
      time: '10:00',
      venue: 'Paris tour',
      capacity: 20,
      booked: 0,
      price: 100,
      status: 'open',
      organizer: 'Event Team',
    },
  ];

  activities: ActivityRow[] = [
    { title: 'Yoga Morning', schedule: 'Mon, Wed, Fri • 07:00', type: 'Wellness', venue: 'Studio A', capacity: 20, booked: 12, price: 0, status: 'open' },
    { title: 'Book Club', schedule: 'Tue • 18:30', type: 'Social', venue: 'Lounge', capacity: 25, booked: 15, price: 0, status: 'open' },
    { title: 'Live Music', schedule: 'Sat • 20:00', type: 'Entertainment', venue: 'Main Hall', capacity: 80, booked: 44, price: 250, status: 'closed' },
  ];

  bookings: BookingRow[] = [
    { event: 'Abc events', attendee: 'Amit Sharma', date: 'Feb 13, 2026', amount: 7, status: 'confirmed' },
    { event: 'test event', attendee: 'Walid Shalaby', date: 'Feb 19, 2026', amount: 100, status: 'pending' },
    { event: 'Book Club', attendee: 'Benjamin Appiah', date: 'Mar 02, 2026', amount: 0, status: 'confirmed' },
  ];

  readonly typeForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  readonly venueForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    location: ['', [Validators.required, Validators.minLength(2)]],
    capacity: [0, [Validators.required, Validators.min(1)]],
  });

  readonly eventForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    type: ['', Validators.required],
    venue: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    capacity: [1, [Validators.required, Validators.min(1)]],
    ticketPrice: [0, [Validators.required, Validators.min(0)]],
    description: [''],
    organizer: ['', [Validators.required, Validators.minLength(2)]],
  });

  constructor(private fb: FormBuilder) {}

  get totalRegistrations(): number {
    return this.bookings.length;
  }

  get upcomingEventsCount(): number {
    return this.events.filter(event => event.status === 'open').length;
  }

  get weeklyActivitiesCount(): number {
    return this.activities.length;
  }

  get totalRevenue(): number {
    return this.events.reduce((sum, event) => sum + event.price, 0);
  }

  get filteredEvents(): EventCard[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.events.filter(event => {
      if (!term) return true;
      return [event.name, event.type, event.date, event.time, event.venue, event.organizer, String(event.capacity), String(event.booked)]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }

  get pagedEvents(): EventCard[] {
    const start = (this.currentPage - 1) * this.rowsPerPage;
    return this.filteredEvents.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredEvents.length / this.rowsPerPage));
  }

  get rowsRangeLabel(): string {
    const start = this.filteredEvents.length === 0 ? 0 : (this.currentPage - 1) * this.rowsPerPage + 1;
    const end = Math.min(this.currentPage * this.rowsPerPage, this.filteredEvents.length);
    return `Showing ${start} to ${end} of ${this.filteredEvents.length} results`;
  }

  setTab(tab: EventTab): void {
    this.activeTab = tab;
  }

  openDialog(dialog: EventDialog): void {
    this.activeDialog = dialog;
    this.activeRowMenu = null;
  }

  closeDialog(): void {
    this.activeDialog = null;
    this.activeRowMenu = null;
  }

  toggleRowMenu(id: number): void {
    this.activeRowMenu = this.activeRowMenu === id ? null : id;
  }

  addEventType(): void {
    this.typeForm.markAllAsTouched();
    if (this.typeForm.invalid) return;

    const name = (this.typeForm.value.name ?? '').trim();
    if (!name) return;

    this.eventTypes = [{ name, status: 'active' }, ...this.eventTypes];
    this.typeForm.reset();
    this.activityMessage = `Event type "${name}" created.`;
    this.activeDialog = null;
  }

  addVenue(): void {
    this.venueForm.markAllAsTouched();
    if (this.venueForm.invalid) return;

    const value = this.venueForm.getRawValue();
    this.venues = [
      {
        name: value.name ?? 'New Venue',
        location: value.location ?? 'Location',
        capacity: Number(value.capacity ?? 0),
      },
      ...this.venues,
    ];
    this.venueForm.reset();
    this.activityMessage = `Venue "${value.name ?? 'New Venue'}" created.`;
    this.activeDialog = null;
  }

  createEvent(): void {
    this.eventForm.markAllAsTouched();
    if (this.eventForm.invalid) return;

    const value = this.eventForm.getRawValue();
    const event: EventCard = {
      id: this.events.length + 1,
      name: value.name ?? 'New Event',
      type: value.type ?? 'Workshop',
      venue: value.venue ?? 'Venue',
      date: value.date ?? new Date().toLocaleDateString(),
      time: value.time ?? '00:00',
      capacity: Number(value.capacity ?? 1),
      booked: 0,
      price: Number(value.ticketPrice ?? 0),
      status: 'open',
      organizer: value.organizer ?? 'Organizer',
    };

    this.events = [event, ...this.events];
    this.bookings = [
      {
        event: event.name,
        attendee: event.organizer,
        date: event.date,
        amount: event.price,
        status: 'confirmed',
      },
      ...this.bookings,
    ];

    this.eventForm.reset({ capacity: 1, ticketPrice: 0 });
    this.currentPage = 1;
    this.activityMessage = `Event "${event.name}" created.`;
    this.activeDialog = null;
  }

  duplicateEvent(event: EventCard): void {
    const copy: EventCard = {
      ...event,
      id: this.events.length + 1,
      name: `${event.name} Copy`,
      booked: 0,
    };
    this.events = [copy, ...this.events];
    this.activityMessage = `${event.name} duplicated.`;
  }

  closeEvent(event: EventCard): void {
    event.status = 'closed';
    this.activityMessage = `${event.name} marked as closed.`;
  }

  getCapacityRatio(used: number, total: number): number {
    if (!total) return 0;
    return Math.min(100, Math.round((used / total) * 100));
  }

  nextPage(): void {
    this.currentPage = Math.min(this.totalPages, this.currentPage + 1);
  }

  previousPage(): void {
    this.currentPage = Math.max(1, this.currentPage - 1);
  }
}
