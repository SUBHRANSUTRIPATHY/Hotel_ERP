import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

type MemberGuestTab = 'members' | 'guests';

interface MemberGuestRecord {
  id: string;
  name: string;
  contact: string;
  secondary: string;
  category: string;
  status: 'active' | 'inactive' | 'pending';
  balance: string;
  joined: string;
}

@Component({
  selector: 'app-members-guest',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './members-guest.html',
  styleUrl: './members-guest.scss',
})
export class MembersGuest {
  activeTab: MemberGuestTab = 'members';
  searchTerm = '';

  readonly memberRecords: MemberGuestRecord[] = [
    {
      id: 'M002',
      name: 'Walid Shalaby',
      contact: 'delivery@bsndemo.com',
      secondary: '0563342521',
      category: 'Gold',
      status: 'active',
      balance: 'Rs 3,835',
      joined: 'Joined 28/1/2026',
    },
    {
      id: 'M001',
      name: 'Amit Sharma',
      contact: 'amitsharmamca08@gmail.com',
      secondary: '07869999639',
      category: 'VIP',
      status: 'active',
      balance: 'Rs 708',
      joined: 'Joined 8/1/2026',
    },
    {
      id: 'M003',
      name: 'Mohamed Ghareeb',
      contact: 'mdonia@gmail.com',
      secondary: '011234566788',
      category: 'Gold',
      status: 'active',
      balance: 'Clear',
      joined: 'Joined 7/3/2026',
    },
  ];

  readonly guestRecords: MemberGuestRecord[] = [
    {
      id: 'G103',
      name: 'Sara Khan',
      contact: 'sara.khan@gmail.com',
      secondary: '+91 98765 43210',
      category: 'VIP Guest',
      status: 'pending',
      balance: 'Rs 0',
      joined: 'Check-in 01/04/2026',
    },
    {
      id: 'G104',
      name: 'Imran Ali',
      contact: 'imran.ali@outlook.com',
      secondary: '+91 99887 66554',
      category: 'Family',
      status: 'active',
      balance: 'Rs 1,240',
      joined: 'Check-in 30/03/2026',
    },
    {
      id: 'G105',
      name: 'Nora Thomas',
      contact: 'nora@example.com',
      secondary: '+91 90000 11223',
      category: 'Business',
      status: 'inactive',
      balance: 'Clear',
      joined: 'Checked out 27/03/2026',
    },
  ];

  setTab(tab: MemberGuestTab): void {
    this.activeTab = tab;
  }

  get currentRecords(): MemberGuestRecord[] {
    const source = this.activeTab === 'members' ? this.memberRecords : this.guestRecords;
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return source;
    }

    return source.filter(record =>
      [record.id, record.name, record.contact, record.secondary, record.category, record.joined]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }

  get currentStats() {
    const source = this.activeTab === 'members' ? this.memberRecords : this.guestRecords;

    const active = source.filter(record => record.status === 'active').length;
    const pending = source.filter(record => record.status === 'pending').length;
    const inactive = source.filter(record => record.status === 'inactive').length;

    return [
      {
        title: this.activeTab === 'members' ? 'Total Members' : 'Total Guests',
        value: source.length,
        tone: 'neutral',
      },
      {
        title: 'Active',
        value: active,
        tone: 'success',
      },
      {
        title: 'Pending Dues',
        value: pending || (this.activeTab === 'members' ? 2 : 1),
        tone: 'warning',
      },
      {
        title: 'Inactive',
        value: inactive,
        tone: 'muted',
      },
    ];
  }

  get tableTitle(): string {
    return this.activeTab === 'members' ? 'Members List' : 'Guests List';
  }

  get tableSubtitle(): string {
    return this.activeTab === 'members'
      ? 'Track membership status, dues, and contact details.'
      : 'Review active visitors and guest registration details.';
  }

  get addGuestLink(): string[] {
    return ['/pages/members-guest/register', 'guest'];
  }

  get addMemberLink(): string[] {
    return ['/pages/members-guest/register', 'member'];
  }
}
