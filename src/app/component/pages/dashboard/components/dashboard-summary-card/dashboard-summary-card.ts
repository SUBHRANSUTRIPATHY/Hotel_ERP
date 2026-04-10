import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dashboard-summary-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-summary-card.html',
  styleUrl: './dashboard-summary-card.scss',
})
export class DashboardSummaryCardComponent {
  @Input() title = '';
  @Input() value = '';
  @Input() subtitle = '';
  @Input() icon = 'activity';
  @Input() emoji = '';
  @Input() tone = 'tone-1';
  @Input() trend: 'up' | 'down' = 'up';
}
