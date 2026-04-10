import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { SamplePage1 } from '../pages/sample-page1/sample-page1';
import { SamplePage2 } from '../pages/sample-page2/sample-page2';

@Component({
  selector: 'app-sample-page',
  standalone: true,
  imports: [CommonModule, SamplePage1, SamplePage2],
  templateUrl: './sample-page.html',
  styleUrl: './sample-page.scss',
})
export class SamplePage {}
