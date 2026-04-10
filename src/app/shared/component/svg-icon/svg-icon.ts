import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';

import { LayoutService } from '../../services/layout.service';

@Component({
  selector: 'app-svg-icon',
  imports: [CommonModule],
  templateUrl: './svg-icon.html',
  styleUrls: ['./svg-icon.scss'],
})
export class SvgIcon {
  layoutService = inject(LayoutService);

  public readonly icon = input<string>();

  getSvgType() {
    return (
      document.getElementsByClassName('sidebar-wrapper')[0].getAttribute('icon') == 'stroke-svg'
    );
  }
}
