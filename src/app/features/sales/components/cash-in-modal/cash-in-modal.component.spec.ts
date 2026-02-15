import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashInModalComponent } from './cash-in-modal.component';

describe('CashInModalComponent', () => {
  let component: CashInModalComponent;
  let fixture: ComponentFixture<CashInModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CashInModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CashInModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
