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
  | 'SOCIETE'
  | 'AUTO_ENTREPRENEUR'

export type Lieu =
  | 'ETABLISSEMENT'
  | 'DOMICILE'

export type BusinessType =
  | 'RESTAURANT'
  | 'SPA'
  | 'ACTIVITY'

export type TimeUnit =
  | 'MINUTES'
  | 'HEURES'
  | 'JOURS';
