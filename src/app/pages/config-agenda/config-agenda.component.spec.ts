import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigAgendaComponent } from './config-agenda.component';

describe('SettingsComponent', () => {
  let component: ConfigAgendaComponent;
  let fixture: ComponentFixture<ConfigAgendaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfigAgendaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfigAgendaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
