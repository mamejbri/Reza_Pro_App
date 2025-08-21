export interface Category {
  id: number;
  name: string;
  slug: string;
  imageUrl: string;
}

export interface RestaurantDTO {
  id: number;
  nom: string;
  /** Selected category ids for the restaurant */
  categoryIds: number[];
    categories?: Category[];

  /** Optional full objects (as returned by the backend) */
}

/** Request body for updating categories */
export interface UpdateRestaurantCategoriesRequest {
  categoryIds: number[];
}
