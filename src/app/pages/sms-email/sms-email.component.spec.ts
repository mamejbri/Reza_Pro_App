import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmsEmailComponent } from './sms-email.component';

describe('SmsEmailComponent', () => {
  let component: SmsEmailComponent;
  let fixture: ComponentFixture<SmsEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmsEmailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SmsEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
