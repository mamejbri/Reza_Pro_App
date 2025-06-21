import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FicheEtablissementComponent } from './fiche-etablissement.component';

describe('FicheEtablissementComponent', () => {
  let component: FicheEtablissementComponent;
  let fixture: ComponentFixture<FicheEtablissementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FicheEtablissementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FicheEtablissementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
