// services/locataireService.ts
import type { Locataire, LocataireCreate } from "../types/locataire"

const API_URL = "http://192.168.1.101:8000/locataires/" // ou ton IP réseau si mobile device

// Récupérer tous les locataires
export const getLocataires = async (): Promise<Locataire[]> => {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error("Erreur lors de la récupération des locataires")
  return res.json()
}
export const createLocataire = async (data: LocataireCreate): Promise<Locataire> => {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Erreur lors de la création du locataire")
  return res.json()
}

// Récupérer un locataire par ID
export const getLocataireById = async (id: number): Promise<Locataire> => {
  const res = await fetch(`${API_URL}${id}`)
  if (!res.ok) throw new Error("Locataire non trouvé")
  return res.json()
}
// Mettre à jour un locataire
export const updateLocataire = async (id: number, data: Partial<LocataireCreate>): Promise<Locataire> => {
  const res = await fetch(`${API_URL}${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Erreur lors de la mise à jour du locataire")
  return res.json()
}

// Supprimer un locataire
export const deleteLocataire = async (id: number): Promise<void> => {
  const res = await fetch(`${API_URL}${id}`, {
    method: "DELETE",
  })
  if (!res.ok) throw new Error("Erreur lors de la suppression du locataire")
  // Pas de return nécessaire, juste confirmer que la suppression a réussi
}

