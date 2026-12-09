export default function creerEntree(statut, acteurId) {
  return { statut: statut, acteur: acteurId, date: new Date() };
}