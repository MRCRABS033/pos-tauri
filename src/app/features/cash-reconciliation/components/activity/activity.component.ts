import { Component, OnInit, computed, signal } from '@angular/core';
import { CashFlowService } from '../../../../core/services/cash-flow.service';
import { CashBoxService } from '../../../../core/services/cash-box.service';
import { AuthService } from '../../../../core/services/auth.service';
import { CashFlowResponseDto } from '../../../cash-flows/dtos/cash-flow-response.schema';
import {CurrencyPipe, DatePipe} from "@angular/common";

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe
  ],
  templateUrl: './activity.component.html',
  styleUrl: './activity.component.css'
})
export class ActivityComponent implements OnInit {
  cashBoxId = signal<string | null>(null);
  readonly username = signal<string | null>(null);
  readonly data = signal<CashFlowResponseDto[]>([]);
  readonly cashExitsArray = computed(() => this.data().filter((item) => item.type === 2));
  readonly cashEntriesArray = computed(() => this.data().filter((item) => item.type === 1));

  constructor(
    private readonly cashFlowService: CashFlowService,
    private readonly cashBoxService: CashBoxService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.getUserData();
    const fullName = [user?.name, user?.lastName].filter(Boolean).join(' ');
    this.username.set(fullName);

    const userId = this.authService.getUserId();
    if (!userId) {
      return;
    }

    this.cashBoxService.GetLatestByUser(userId).subscribe({
      next: (box) => {
        this.cashBoxId.set(box.id);
        this.getCashFlowData();
      },
      error: (err) => {
        console.error("Error cargando cashBox", err);
      }
    });
  }

  private getCashFlowData(): void {
    const id = this.cashBoxId();
    if (!id) {
      return;
    }

    this.cashFlowService.ListByCashBox(id).subscribe({
      next: data => {
        this.data.set(data ?? []);
        console.log(data);
      },
      error: err => {
        this.data.set([]);
      }
    });
  }

  private getUserData() {
    try {
      const raw = localStorage.getItem('pos.auth.user');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}
