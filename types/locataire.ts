// types/locataire.ts
export interface Locataire {
  id: number;
  nom: string;
  prenom: string;
  numero_telephone: string;
  nombre_personnes: number;
  numero_porte: string;
  total_kwh: number;       // ajout
  nombre_pieces: number;   // ajout
}

export interface LocataireCreate {
  nom: string;
  prenom: string;
  numero_telephone: string;
  nombre_personnes: number;
  numero_porte: string;
  total_kwh?: number;       // optionnel (par défaut 0 côté backend)
  nombre_pieces?: number;   // optionnel (par défaut 1 côté backend)
}
