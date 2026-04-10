import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-notification-cart',
  imports: [CommonModule, RouterModule],
  templateUrl: './notification-cart.html',
  styleUrl: './notification-cart.scss',
})
export class NotificationCart {}
