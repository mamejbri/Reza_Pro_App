import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { Client, ClientUpsertRequest, Gender } from '../../model/client.model';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';

import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { ClientsService } from '../../service/client.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,

    // PrimeNG components
    ConfirmDialog,
    Dialog,
    ButtonModule,
    InputTextModule,
    RadioButtonModule,
    CheckboxModule,
    IconFieldModule,
    InputIconModule,
    TableModule,
    PaginatorModule
  ],
  providers: [ConfirmationService],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit, OnDestroy {
  // table data
  rows: Client[] = [];
  loading = false;
  errorMsg = '';

  // paging/sort/search
  pageIndex = 0;
  pageSize = 10;
  total = 0;
  sort = 'createdAt,desc';
  search = '';
  private search$ = new Subject<string>();
  private sub?: Subscription;

  // dialog state
  dialogVisible = false;
  dialogMode: 'new' | 'edit' = 'new';
  editingClient: Client | null = null;

  // form model (for dialog)
  nom = '';
  prenom = '';
  email = '';
  numeroTelephone = '';
  genre: Gender = 'HOMME';
  blockedOnlineBooking = false;

  constructor(
    private cs: ClientsService,
    private confirmation: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.sub = this.search$
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => {
        this.pageIndex = 0;
        this.load();
      });

    this.load();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  // --- table actions ---
  load(): void {
    this.loading = true;
    this.errorMsg = '';
    this.cs.listMine(this.pageIndex, this.pageSize, this.sort, this.search).subscribe({
      next: (page) => {
        this.rows = page.content ?? [];
        this.total = page.totalElements ?? 0;
        this.loading = false;
      },
      error: (err) => {
        console.error('Clients load failed', err);
        this.errorMsg = 'Impossible de charger les clients.';
        this.loading = false;
      }
    });
  }

  onSearchChange(value: string) {
    this.search = value;
    this.search$.next(value);
  }

  onPageChange(ev: PaginatorState) {
    this.pageIndex = Math.floor((ev.first ?? 0) / (ev.rows ?? this.pageSize));
    this.pageSize = ev.rows ?? this.pageSize;
    this.load();
  }

  onSort(field: string) {
    const [f, dir] = (this.sort || '').split(',');
    const nextDir = f === field ? (dir === 'asc' ? 'desc' : 'asc') : 'asc';
    this.sort = `${field},${nextDir}`;
    this.load();
  }

  // --- dialog open/close ---
  openNew() {
    this.dialogMode = 'new';
    this.editingClient = null;
    this.resetForm();
    this.dialogVisible = true;
  }

  openEdit(c: Client) {
    this.dialogMode = 'edit';
    this.editingClient = c;
    this.nom = c.nom ?? '';
    this.prenom = c.prenom ?? '';
    this.email = c.email ?? '';
    this.numeroTelephone = c.numeroTelephone ?? '';
    this.genre = (c.genre as Gender) ?? 'HOMME';
    this.blockedOnlineBooking = !!c.blockedOnlineBooking;
    this.dialogVisible = true;
  }

  closeDialog() {
    this.dialogVisible = false;
  }

  // --- dialog form actions ---
  resetForm() {
    this.nom = '';
    this.prenom = '';
    this.email = '';
    this.numeroTelephone = '';
    this.genre = 'HOMME';
    this.blockedOnlineBooking = false;
  }

  submitDialog() {
    if (!this.nom?.trim() || !this.prenom?.trim()) {
      alert('Veuillez renseigner le nom et le prénom.');
      return;
    }
    const body: ClientUpsertRequest = {
      nom: this.nom.trim(),
      prenom: this.prenom.trim(),
      email: this.email.trim() || null,
      numeroTelephone: this.numeroTelephone?.trim() || null,
      genre: this.genre,
      blockedOnlineBooking: this.blockedOnlineBooking
    };

    if (this.dialogMode === 'new') {
      this.cs.create(body).subscribe({
        next: () => {
          this.dialogVisible = false;
          this.load();
        },
        error: (err) => {
          console.error('Create client failed', err);
          alert("Erreur lors de l'ajout du client.");
        }
      });
    } else if (this.dialogMode === 'edit' && this.editingClient) {
      this.cs.update(this.editingClient.id, body).subscribe({
        next: () => {
          this.dialogVisible = false;
          this.load();
        },
        error: (err) => {
          console.error('Update client failed', err);
          alert('Erreur lors de la modification du client.');
        }
      });
    }
  }

  // --- delete ---
  confirmDelete(c: Client) {
    this.confirmation.confirm({
      header: 'Supprimer un client',
      message: `Supprimer ${c.prenom} ${c.nom} ? Cette action est irréversible.`,
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.cs.remove(c.id).subscribe({
          next: () => this.load(),
          error: (err) => {
            console.error('Delete client failed', err);
            alert('Erreur lors de la suppression.');
          }
        });
      }
    });
  }
}
