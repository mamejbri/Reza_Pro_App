// reservation.model.ts
export type StatutReservation = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'NO_SHOW' | string;

export interface ClientLite {
  id: number;
  nom: string;
  prenom?: string;
  numeroTelephone?: string;
}

export interface PrestationLite {
  id: number;
  nom: string;
  durationMinutes?: number;
}

export interface ReservationRequest {
  clientId: number;
  prestationId: number;
  dateReservation: string; // ISO date 'YYYY-MM-DD'
  heureDebut: string;      // 'HH:mm'
  heureFin?: string | null;
  statut: StatutReservation;
}

export interface ReservationResponse {
  id: number;
  clientId: number;
  clientNom: string;
  clientPrenom?: string;
  clientTelephone?: string;

  prestationId: number;
  prestationNom: string;
  prestationDurationMinutes?: number;

  dateReservation: string;
  heureDebut: string;
  heureFin: string;
  statut: StatutReservation;
}

export interface ReservationListItem {
  id: number;
  dateReservation: string;
  heureDebut: string;
  heureFin: string;
  statut: StatutReservation;

  clientId: number;
  clientNom: string;
  clientPrenom?: string;
  clientTelephone?: string;

  prestationId: number;
  prestationNom: string;
  prestationDurationMinutes?: number;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page (0-based)
  size: number;
}
