import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AllUser } from './all-user/all-user';
import { Messages } from './messages/messages';
import { NotificationCart } from './notification-cart/notification-cart';

@Component({
  selector: 'app-notification',
  imports: [CommonModule, RouterModule, AllUser, Messages, NotificationCart],
  templateUrl: './notification.html',
  styleUrls: ['./notification.scss'],
})
export class Notification {
  public active = 1;
  public notifications: boolean = false;
  public openTab: string = 'all';

  public tabbed(val: string) {
    this.openTab = val;
  }

  notification() {
    this.notifications = !this.notifications;
  }
}
