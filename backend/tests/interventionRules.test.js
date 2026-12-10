import {
  verifierEligibilite,
  preparerPriseEnCharge,
  verifierTransition,
} from "../src/services/interventionRules.js";

const technicienLibre = {
  _id: "tech1",
  disponibilite: true,
  localisation: { type: "Point", coordinates: [-7.5898, 33.5731] },
};

describe("prise en charge valide", () => {
  test("prepare le statut, le technicien et l'historique", () => {
    expect(() => verifierEligibilite(technicienLibre, false)).not.toThrow();

    const update = preparerPriseEnCharge(technicienLibre);

    expect(update.$set.statut).toBe("affectee");
    expect(update.$set.technicien).toBe("tech1");
    expect(update.$set.missionActive).toBe(true);
    expect(update.$push.historique.statut).toBe("affectee");
    expect(update.$push.historique.acteur).toBe("tech1");
  });
});

describe("technicien non eligible", () => {
  test.each([
    ["indisponible", { ...technicienLibre, disponibilite: false }, false, 403],
    ["deja occupe", technicienLibre, true, 409],
  ])("%s : prise en charge refusee", (nom, technicien, aMissionActive, statutAttendu) => {
    let erreur;
    try {
      verifierEligibilite(technicien, aMissionActive);
    } catch (err) {
      erreur = err;
    }

    expect(erreur).toBeDefined();
    expect(erreur.status).toBe(statutAttendu);
  });
});

describe("transition de statut", () => {
  test("terminer une intervention encore affectee est refuse (409)", () => {
    let erreur;
    try {
      verifierTransition("affectee", "terminee");
    } catch (err) {
      erreur = err;
    }

    expect(erreur).toBeDefined();
    expect(erreur.status).toBe(409);
  });

  test("affectee -> en_cours est autorise", () => {
    expect(() => verifierTransition("affectee", "en_cours")).not.toThrow();
  });
});