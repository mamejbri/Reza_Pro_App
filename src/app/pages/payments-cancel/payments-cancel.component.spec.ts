import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentsCancelComponent } from './payments-cancel.component';

describe('PaymentsCancelComponent', () => {
  let component: PaymentsCancelComponent;
  let fixture: ComponentFixture<PaymentsCancelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsCancelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentsCancelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
