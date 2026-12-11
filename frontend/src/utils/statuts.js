export const LIBELLES_STATUT = {
  a_prendre_en_charge: "A prendre en charge",
  affectee: "Affectee",
  en_cours: "En cours",
  terminee: "Terminee",
};

export function formaterDate(date) {
  return new Date(date).toLocaleString("fr-FR");
}