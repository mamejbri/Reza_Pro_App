import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AvisContestesComponent } from './avis-contestes.component';

describe('AvisContestesComponent', () => {
  let component: AvisContestesComponent;
  let fixture: ComponentFixture<AvisContestesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvisContestesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AvisContestesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
