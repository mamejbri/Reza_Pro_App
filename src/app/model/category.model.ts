export interface Category {
  id: number;
  name: string;
  slug: string;
  imageUrl: string; // e.g. "/assets/images/logo.png" or a full URL
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Generic page shape if your backend returns Spring Page */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; // current page index (0-based)
}
