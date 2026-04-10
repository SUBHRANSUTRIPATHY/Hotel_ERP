import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { Feathericon } from '../../../feathericon/feathericon';

@Component({
  selector: 'app-all-user',
  imports: [CommonModule, RouterModule, Feathericon],
  templateUrl: './all-user.html',
  styleUrls: ['./all-user.scss'],
})
export class AllUser {}
