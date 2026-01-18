import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemTicketComponent } from './item-ticket.component';

describe('ItemTicketComponent', () => {
  let component: ItemTicketComponent;
  let fixture: ComponentFixture<ItemTicketComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemTicketComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ItemTicketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
