import { BusinessType } from "./etablissement.model";

// reservation.model.ts
export type StatutReservation = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'NO_SHOW' | string;
export type ReservationSource = 'EN_LIGNE' | 'DIRECT' | string;

export interface ClientLite {
  id: number;
  nom: string;
  prenom?: string | null;
  numeroTelephone?: string | null;
}

export interface PrestationLite {
  id: number;
  nom: string;
  durationMinutes?: number | null;
}

/**
 * Request used by legacy create/update.
 * For RESTAURANT you will pass `prestationId: null`.
 */
export interface ReservationRequest {
  clientId: number;
  prestationId: number | null;        // <-- allow null
  dateReservation: string;            // ISO date 'YYYY-MM-DD'
  heureDebut: string;                 // 'HH:mm'
  heureFin?: string | null;
  statut: StatutReservation;
  partySize?:number | null;
  collaborateurId: number | null;        // <-- allow null
  source:ReservationSource

}

/** Response for detail/create/update */
export interface ReservationResponse {
  id: number;

  clientId: number;
  clientNom: string;
  clientPrenom?: string | null;
  clientTelephone?: string | null;

  // ----- Experience-only (nullable for Restaurant) -----
  prestationId?: number | null;               // <-- optional + nullable
  prestationNom?: string | null;
  prestationDurationMinutes?: number | null;

  dateReservation: string;
  heureDebut: string;
  heureFin: string;
  statut: StatutReservation;
}

/** Lightweight row for list */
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

  // For Experience
  prestationId: number | null;                 // allow null for Restaurant rows
  prestationNom: string | null;                // allow null for Restaurant rows
  prestationDurationMinutes?: number;

  businessType:BusinessType;
  // For Restaurant
  partySize?: number;                          // <— add this
  collaborateurId :number | null;
}

/** Unified page shape (size optional to be lenient with backend) */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;          // current page (0-based)
  size?: number;           // <-- optional
}
