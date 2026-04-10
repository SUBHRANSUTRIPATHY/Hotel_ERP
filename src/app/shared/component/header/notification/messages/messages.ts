import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-messages',
  imports: [CommonModule, RouterModule],
  templateUrl: './messages.html',
  styleUrl: './messages.scss',
})
export class Messages {}
