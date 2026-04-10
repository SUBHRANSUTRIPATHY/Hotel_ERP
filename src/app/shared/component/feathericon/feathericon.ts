import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';

import * as feather from 'feather-icons';

@Component({
  selector: 'app-feathericon',
  imports: [CommonModule],
  templateUrl: './feathericon.html',
  styleUrls: ['./feathericon.scss'],
})
export class Feathericon {
  public readonly icon = input<string>();

  ngAfterViewInit() {
    feather.replace();
  }
}
