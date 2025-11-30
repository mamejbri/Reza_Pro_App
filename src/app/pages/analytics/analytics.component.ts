import { CommonModule } from '@angular/common';
import {
  Component,
  ChangeDetectionStrategy,
  Input,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef
} from '@angular/core';

import {
  BehaviorSubject,
  combineLatest,
  switchMap,
  map,
  shareReplay,
  Subscription
} from 'rxjs';

import { AnalyticsService } from '../../service/analytics.service';
import {
  mapKpis,
  mapChannel,
  mapPrestTable,
  mapCollabTable,
  mapTopClients
} from '../../service/analytics.util';
import { take } from 'rxjs/operators';

import dayjs from 'dayjs';
import { Chart, ChartConfiguration } from 'chart.js/auto';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsComponent implements AfterViewInit, OnDestroy {

  @Input() etablissementId!: number;

  sections = [
    { id: 'overview',    title: 'Vue d’ensemble' },
    { id: 'prestations', title: 'Prestation & Catégories' },
    { id: 'collabs',     title: 'Collaborateurs' },
    { id: 'clients',     title: 'Clients' },
    { id: 'rdv',         title: 'RDV & Annulations' }
  ];

  trackByIndex(i: number) { return i; }

  /* Active tab */
  active = 'overview';
  setActive(id: string) {
  this.active = id;

  // Remove all existing charts to avoid stale instances
  this.destroyAllCharts();

  // After DOM updates, recreate charts for the new tab
  setTimeout(() => this.renderChartsForActiveTab(), 30);
}

private destroyAllCharts() {
  Object.values(this.charts).forEach(c => {
    try { c?.destroy(); } catch (_) {}
  });
  this.charts = {};
}


private renderChartsForActiveTab() {

  if (this.active === 'overview' && this.channelDonutRef) {
    this.channelSplit$.pipe(take(1)).subscribe(s => {
      this.upsertChart('channelDonut', this.channelDonutRef, {
        type: 'doughnut',
        data: {
          labels: ['En ligne', 'Direct'],
          datasets: [{ data: [s.ONLINE.count, s.DIRECT.count] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    });
  }

  if (this.active === 'collabs' && this.collabCABarRef) {
    this.collabTable$.pipe(take(1)).subscribe(rows => {

      this.upsertChart('collabCABar', this.collabCABarRef, {
        type: 'bar',
        data: {
          labels: rows.map(r => r.collaborateurName),
          datasets: [{ label: 'CA', data: rows.map(r => r.revenue) }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

      this.upsertChart('collabHoursBar', this.collabHoursBarRef, {
        type: 'bar',
        data: {
          labels: rows.map(r => r.collaborateurName),
          datasets: [{ label: 'Heures', data: rows.map(r => r.hours) }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

    });
  }

  if (this.active === 'clients' && this.topSpendBarRef) {
    this.topClients$.pipe(take(1)).subscribe(top => {

      this.upsertChart('topSpendBar', this.topSpendBarRef, {
        type: 'bar',
        data: {
          labels: top.bySpend.map(c => c.clientName),
          datasets: [{ label: 'CA', data: top.bySpend.map(c => c.totalCA) }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

      this.upsertChart('topFreqBar', this.topFreqBarRef, {
        type: 'bar',
        data: {
          labels: top.byFreq.map(c => c.clientName),
          datasets: [{ label: 'RDV', data: top.byFreq.map(c => c.nbRDV) }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

    });
  }
}



  isActive(id: string) { return this.active === id; }

  /* Date range */
  private from$ = new BehaviorSubject(dayjs().subtract(90, 'day').format('YYYY-MM-DD'));
  private to$   = new BehaviorSubject(dayjs().format('YYYY-MM-DD'));

  private _payload$ = combineLatest([this.from$, this.to$]).pipe(
    switchMap(([from, to]) =>
      this.svc.fetchWindow(this.etablissementId, from, to)
    ),
    shareReplay(1)
  );

  /* Mapped data streams */
  kpis$ = this._payload$.pipe(map(pl => mapKpis(pl)));
  channelSplit$ = this._payload$.pipe(map(pl => mapChannel(pl)));
  prestationsTable$ = this._payload$.pipe(map(pl => mapPrestTable(pl)));
  collabTable$ = this._payload$.pipe(map(pl => mapCollabTable(pl)));
  topClients$ = this._payload$.pipe(map(pl => mapTopClients(pl)));

  /* Charts canvases */
  @ViewChild('channelDonut') channelDonutRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('collabCABar') collabCABarRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('collabHoursBar') collabHoursBarRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topSpendBar') topSpendBarRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topFreqBar') topFreqBarRef!: ElementRef<HTMLCanvasElement>;

  charts: Record<string, Chart | undefined> = {};
  subs: Subscription[] = [];

  constructor(private svc: AnalyticsService) {}

  setWindow(fromISO: string, toISO: string) {
    this.from$.next(fromISO);
    this.to$.next(toISO);
  }

  /* --------------------------
        INIT CHARTS
  ---------------------------*/
  ngAfterViewInit(): void {
  setTimeout(() => this.renderChartsForActiveTab(), 50);

    /* === Overview chart === */
    this.subs.push(
      this.channelSplit$.subscribe(split => {
        if (this.active !== 'overview') return;

        setTimeout(() => {
          this.upsertChart('channelDonut', this.channelDonutRef, {
            type: 'doughnut',
            data: {
              labels: ['En ligne', 'Direct'],
              datasets: [
                { data: [split.ONLINE.count, split.DIRECT.count] }
              ]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });
        });
      })
    );

    /* === Collaborateurs charts === */
    this.subs.push(
      this.collabTable$.subscribe(rows => {
        if (this.active !== 'collabs') return;

        setTimeout(() => {

          this.upsertChart('collabCABar', this.collabCABarRef, {
            type: 'bar',
            data: {
              labels: rows.map(r => r.collaborateurName),
              datasets: [{ label: 'CA', data: rows.map(r => r.revenue || 0) }]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });

          this.upsertChart('collabHoursBar', this.collabHoursBarRef, {
            type: 'bar',
            data: {
              labels: rows.map(r => r.collaborateurName),
              datasets: [{ label: 'Heures', data: rows.map(r => r.hours || 0) }]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });

        });
      })
    );

    /* === Clients charts === */
    this.subs.push(
      this.topClients$.subscribe(top => {
        if (this.active !== 'clients') return;

        setTimeout(() => {

          this.upsertChart('topSpendBar', this.topSpendBarRef, {
            type: 'bar',
            data: {
              labels: top.bySpend.map(c => c.clientName),
              datasets: [{ label: 'CA', data: top.bySpend.map(c => c.totalCA) }]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });

          this.upsertChart('topFreqBar', this.topFreqBarRef, {
            type: 'bar',
            data: {
              labels: top.byFreq.map(c => c.clientName),
              datasets: [{ label: 'RDV', data: top.byFreq.map(c => c.nbRDV) }]
            },
            options: { responsive: true, maintainAspectRatio: false }
          });

        });
      })
    );
  }

  /* Utility to compute total prestations */
  totalPrestations(rows: { total: number }[]): number {
    return rows.reduce((sum, r) => sum + (r.total || 0), 0);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    Object.values(this.charts).forEach(c => c?.destroy());
  }

  /* Chart creation/updating */
  private upsertChart(
    key: string,
    ref: ElementRef<HTMLCanvasElement>,
    cfg: ChartConfiguration
  ) {
    const existing = this.charts[key];
    if (existing) {
      existing.data = cfg.data!;
      existing.update();
      return;
    }
    const ctx = ref?.nativeElement?.getContext('2d');
    if (!ctx) return;

    this.charts[key] = new Chart(ctx, cfg);
  }

  /* Resize only visible charts */
  private resizeVisibleCharts() {
    for (const chart of Object.values(this.charts)) {
      if (chart && chart.canvas?.offsetParent !== null) {
        chart.resize();
        chart.update();
      }
    }
  }
}
