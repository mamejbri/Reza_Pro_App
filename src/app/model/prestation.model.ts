export interface Prestation {
  id: number;
  nom: string;
  description: string;
  visible: boolean;
  validated: boolean;
  hidden: boolean;
  showAsUnavailable: boolean;

  prixFixe?: number;
  prixMin?: number;
  prixMax?: number;

  durationMinutes?: number;
  preparationTimeMinutes?: number;

  categorieId?: number;
  categorieNom?: string;

  collaborateursIds?: number[];
  ressourcesIds?: number[];
}
