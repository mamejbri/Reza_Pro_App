export interface Etablissement {
  id?: number;

  nom: string;
  nomResponsable: string;
  prenomResponsable: string;
  description?: string;

  numeroTelephone: string;
  ice: string;
  adresse: string;

  statut_juridique: StatutJuridique;
  lieu: Lieu;
  businessType: BusinessType;

  photoPaths?: string[];

  heureOuvertureMatin?: string;  // LocalTime → string (e.g. "08:00")
  heureFermetureMatin?: string;
  heureOuvertureMidi?: string;
  heureFermetureMidi?: string;

  averageRating?: number;
  reviewCount?: number;

  priseRdvUnite?: TimeUnit;
  priseRdvValeur?: number;
}

// Enums matching backend
export type StatutJuridique =
  | 'SARL'
  | 'SARL_AU'
  | 'SA'
  | 'SNC'
  | 'AUTRE'; // Add all backend values

export type Lieu =
  | 'CASABLANCA'
  | 'RABAT'
  | 'MARRAKECH'
  | 'AUTRE'; // Add all backend values

export type BusinessType =
  | 'RESTAURANT'
  | 'SALON_BEAUTE'
  | 'ACTIVITE_LOISIR'
  | 'AUTRE'; // Add all backend values

export type TimeUnit =
  | 'MINUTES'
  | 'HEURES'
  | 'JOURS';
