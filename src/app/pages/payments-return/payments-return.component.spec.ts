import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentsReturnComponent } from './payments-return.component';

describe('PaymentsReturnComponent', () => {
  let component: PaymentsReturnComponent;
  let fixture: ComponentFixture<PaymentsReturnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsReturnComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentsReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
