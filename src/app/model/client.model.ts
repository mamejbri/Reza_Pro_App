export type Gender = 'HOMME' | 'FEMME' | 'ENFANT' | 'AUTRE';

export interface Client {
  id: number;
  nom: string;
  prenom: string;
  email?: string | null;
  numeroTelephone?: string | null;
  genre?: Gender | null;
  blockedOnlineBooking?: boolean | null;

  createdAt?: string;
  updatedAt?: string;
}

export interface ClientUpsertRequest {
  nom: string;
  prenom: string;
  email?: string | null;
  numeroTelephone?: string | null;
  genre?: Gender | null;
  blockedOnlineBooking?: boolean | null;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; // 0-based page index
}
