import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  BriefcaseBusiness,
  LayoutDashboard,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { api } from "../../api";
import EvaluationsAdmin from "../Evaluation/EvaluationsAdmin";
import styles from "./Admin.module.css";

const rubriques = [
  { id: "overview", label: "Vue générale", Icon: LayoutDashboard },
  { id: "organisations", label: "Organisations", Icon: Building2 },
  { id: "developpeurs", label: "Développeurs", Icon: Users },
  { id: "offres", label: "Offres publiées", Icon: BriefcaseBusiness },
  { id: "evaluations", label: "Gestion des évaluations", Icon: Star },
];

const stylesRubriques = {
  organisations: {
    navigation: styles.navigationOrganisations,
    titre: styles.titreOrganisations,
  },
  developpeurs: {
    navigation: styles.navigationDeveloppeurs,
    titre: styles.titreDeveloppeurs,
  },
  offres: {
    navigation: styles.navigationOffres,
    titre: styles.titreOffres,
  },
  evaluations: {
    navigation: styles.navigationEvaluations,
    titre: styles.titreEvaluations,
  },
};

const rayonAnneau = 49;
const circonferenceAnneau = 2 * Math.PI * rayonAnneau;

function recupererDonneesAdmin() {
  return Promise.all([
    api("/developers"),
    api("/organizations"),
    api("/offers/publiees"),
  ]);
}

function VueGenerale({ organisations, developpeurs, offres }) {
  const totalUtilisateurs = organisations.length + developpeurs.length;
  const longueurOrganisations = totalUtilisateurs
    ? (organisations.length / totalUtilisateurs) * circonferenceAnneau
    : 0;
  const longueurDeveloppeurs = totalUtilisateurs
    ? (developpeurs.length / totalUtilisateurs) * circonferenceAnneau
    : 0;

  const comptesOffres = new Map();
  organisations.forEach((organisation) => {
    const nom = organisation.name?.trim();
    if (nom) comptesOffres.set(nom, 0);
  });
  offres.forEach((offre) => {
    const nom = offre.organization?.name?.trim() || "Organisation non renseignée";
    comptesOffres.set(nom, (comptesOffres.get(nom) || 0) + 1);
  });

  const offresParOrganisation = Array.from(comptesOffres.entries()).sort(
    ([nomA], [nomB]) => nomA.localeCompare(nomB, "fr")
  );
  const maximumOffres = Math.max(
    0,
    ...offresParOrganisation.map(([, nombre]) => nombre)
  );

  return (
    <div className={styles.vueGenerale}>
      <section className={styles.statistiques} aria-label="Statistiques">
        <article className={`${styles.statistique} ${styles.statistiqueOrganisations}`}>
          <span className={`${styles.iconeStat} ${styles.iconeViolet}`}>
            <Building2 size={20} aria-hidden="true" />
          </span>
          <p>Organisations</p>
          <strong>{organisations.length}</strong>
          <small>Total inscrites</small>
        </article>

        <article className={`${styles.statistique} ${styles.statistiqueDeveloppeurs}`}>
          <span className={`${styles.iconeStat} ${styles.iconeBleu}`}>
            <Users size={20} aria-hidden="true" />
          </span>
          <p>Développeurs</p>
          <strong>{developpeurs.length}</strong>
          <small>Total inscrits</small>
        </article>

        <article className={`${styles.statistique} ${styles.statistiqueOffres}`}>
          <span className={`${styles.iconeStat} ${styles.iconeOrange}`}>
            <BriefcaseBusiness size={20} aria-hidden="true" />
          </span>
          <p>Offres publiées</p>
          <strong>{offres.length}</strong>
          <small>Disponibles sur la plateforme</small>
        </article>
      </section>

      <section className={styles.graphiques} aria-label="Graphiques du tableau de bord">
        <article className={styles.graphique}>
          <div className={styles.enteteGraphique}>
            <div>
              <h2>Communauté</h2>
              <p>Organisations et développeurs inscrits</p>
            </div>
          </div>

          <div className={styles.repartition}>
            <svg
              className={styles.anneau}
              viewBox="0 0 140 140"
              role="img"
              aria-label={`${organisations.length} organisations et ${developpeurs.length} développeurs`}
            >
              <circle
                cx="70"
                cy="70"
                r={rayonAnneau}
                fill="none"
                stroke="#eef0f6"
                strokeWidth="17"
              />
              {totalUtilisateurs > 0 && (
                <>
                  <circle
                    cx="70"
                    cy="70"
                    r={rayonAnneau}
                    fill="none"
                    stroke="#93c5fd"
                    strokeWidth="17"
                    strokeDasharray={`${longueurOrganisations} ${circonferenceAnneau - longueurOrganisations}`}
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={rayonAnneau}
                    fill="none"
                    stroke="#c4b5fd"
                    strokeWidth="17"
                    strokeDasharray={`${longueurDeveloppeurs} ${circonferenceAnneau - longueurDeveloppeurs}`}
                    strokeDashoffset={-longueurOrganisations}
                    transform="rotate(-90 70 70)"
                  />
                </>
              )}
              <text x="70" y="68" textAnchor="middle" className={styles.texteAnneau}>
                {totalUtilisateurs}
              </text>
              <text x="70" y="86" textAnchor="middle" className={styles.sousTexteAnneau}>
                membres
              </text>
            </svg>

            <div className={styles.legende}>
              <div>
                <span className={`${styles.pointLegende} ${styles.pointViolet}`} />
                <span className={styles.libelleOrganisation}>Organisations</span>
                <strong className={styles.valeurOrganisation}>{organisations.length}</strong>
              </div>
              <div>
                <span className={`${styles.pointLegende} ${styles.pointBleu}`} />
                <span className={styles.libelleDeveloppeur}>Développeurs</span>
                <strong className={styles.valeurDeveloppeur}>{developpeurs.length}</strong>
              </div>
              {totalUtilisateurs === 0 && (
                <p className={styles.noteGraphique}>Aucune donnée à représenter.</p>
              )}
            </div>
          </div>
        </article>

        <article className={`${styles.graphique} ${styles.graphiqueOffres}`}>
          <div className={styles.enteteGraphique}>
            <div>
              <h2>Offres par organisation</h2>
              <p>Nombre d’offres publiées</p>
            </div>
            <span className={styles.totalOffres}>{offres.length} offres</span>
          </div>

          {offresParOrganisation.length === 0 ? (
            <p className={styles.noteGraphique}>Aucune offre publiée à afficher.</p>
          ) : (
            <div className={styles.barres}>
              {offresParOrganisation.map(([nom, nombre]) => (
                <div className={styles.ligneBarre} key={nom}>
                  <span className={styles.nomOrganisation} title={nom}>{nom}</span>
                  <div
                    className={styles.fondBarre}
                    role="img"
                    aria-label={`${nom} : ${nombre} offre${nombre > 1 ? "s" : ""}`}
                  >
                    <span
                      className={styles.barre}
                      style={{
                        width: maximumOffres
                          ? `${(nombre / maximumOffres) * 100}%`
                          : "0%",
                      }}
                    />
                  </div>
                  <strong className={styles.valeurBarre}>{nombre}</strong>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}

function Admin() {
  const [developpeurs, setDeveloppeurs] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [offres, setOffres] = useState([]);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(true);
  const [ongletActif, setOngletActif] = useState("overview");

  const actualiserDonnees = useCallback(
    ([listeDeveloppeurs, listeOrganisations, listeOffres]) => {
      setDeveloppeurs(listeDeveloppeurs);
      setOrganisations(listeOrganisations);
      setOffres(listeOffres);
    },
    []
  );

  const chargerDonnees = useCallback(async () => {
    try {
      actualiserDonnees(await recupererDonneesAdmin());
      setErreur("");
    } catch (e) {
      setErreur(e.message);
    }
  }, [actualiserDonnees]);

  useEffect(() => {
    let active = true;

    recupererDonneesAdmin()
      .then((donnees) => {
        if (active) actualiserDonnees(donnees);
      })
      .catch((e) => {
        if (active) setErreur(e.message);
      })
      .finally(() => {
        if (active) setChargement(false);
      });

    return () => {
      active = false;
    };
  }, [actualiserDonnees]);

  async function supprimerDeveloppeur(dev) {
    if (!window.confirm(`Supprimer définitivement le compte de ${dev.fullName} ?`)) {
      return;
    }

    setErreur("");
    setMessage("");

    try {
      await api("/admin/developers/" + dev.idDeveloper, "DELETE");
      setMessage(`Le compte de ${dev.fullName} a été supprimé.`);
      await chargerDonnees();
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function supprimerOrganisation(org) {
    if (!window.confirm(
      `Supprimer définitivement ${org.name} ainsi que toutes ses offres ?`
    )) {
      return;
    }

    setErreur("");
    setMessage("");

    try {
      await api("/admin/organizations/" + org.idOrganization, "DELETE");
      setMessage(`Le compte de ${org.name} a été supprimé.`);
      await chargerDonnees();
    } catch (e) {
      setErreur(e.message);
    }
  }

  function changerRubrique(id) {
    setOngletActif(id);
    setMessage("");
    setErreur("");
  }

  const rubriqueActive = rubriques.find((rubrique) => rubrique.id === ongletActif);

  return (
    <div className={`page ${styles.adminPage}`}>
      <div className={styles.disposition}>
        <aside className={styles.sidebar}>
          <div className={styles.identiteSidebar}>
            <div className={styles.logoAdmin}>D</div>
            <div>
              <strong>DevOnDeck</strong>
              <span>Administration</span>
            </div>
          </div>

          <p className={styles.titreNavigation}>ESPACE ADMIN</p>
          <nav className={styles.navigation} aria-label="Navigation administrateur">
            {rubriques.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`${styles.boutonNavigation} ${stylesRubriques[id]?.navigation || ""} ${
                  ongletActif === id ? styles.navigationActive : ""
                }`}
                aria-pressed={ongletActif === id}
                onClick={() => changerRubrique(id)}
              >
                <Icon size={19} strokeWidth={2} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

         
        </aside>

        <main className={styles.contenu}>
          <header className={styles.entetePage}>
            <div>
              <p className={styles.surtitre}>TABLEAU DE BORD</p>
              <h1 className={stylesRubriques[ongletActif]?.titre || ""}>
                {rubriqueActive?.label || "Vue générale"}
              </h1>
            
            </div>
           
          </header>

          {message && <p className={`succes ${styles.alerte}`}>{message}</p>}
          {erreur && (
            <p className={`erreur ${styles.alerte}`} role="alert">{erreur}</p>
          )}

          {chargement ? (
            <p className={styles.chargement}>Chargement des données...</p>
          ) : (
            <>
              {ongletActif === "overview" && (
                <VueGenerale
                  organisations={organisations}
                  developpeurs={developpeurs}
                  offres={offres}
                />
              )}

              {ongletActif === "organisations" && (
                <section className={`${styles.panneau} ${styles.panneauOrganisations}`}>
                  <div className={styles.entetePanneau}>
                    <div>
                      <h2>Organisations</h2>
                      <p>Comptes inscrits sur la plateforme</p>
                    </div>
                    <span className={styles.compteur}>{organisations.length}</span>
                  </div>

                  {organisations.length === 0 ? (
                    <p className={styles.etatVide}>Aucune organisation.</p>
                  ) : (
                    <div className={styles.liste}>
                      {organisations.map((organisation) => (
                        <article className={`${styles.ligneMembre} ${styles.ligneOrganisation}`} key={organisation.idOrganization}>
                          <div className={styles.avatarMembre}>
                            <Building2 size={19} aria-hidden="true" />
                          </div>
                          <div className={`${styles.detailsMembre} ${styles.detailsOrganisation}`}>
                            <strong>{organisation.name}</strong>
                            <span>{organisation.email}</span>
                          </div>
                          <button
                            type="button"
                            className={styles.boutonSupprimer}
                            onClick={() => supprimerOrganisation(organisation)}
                            aria-label={`Supprimer ${organisation.name}`}
                          >
                            <Trash2 size={16} aria-hidden="true" />
                            <span>Supprimer</span>
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {ongletActif === "developpeurs" && (
                <section className={`${styles.panneau} ${styles.panneauDeveloppeurs}`}>
                  <div className={styles.entetePanneau}>
                    <div>
                      <h2>Développeurs</h2>
                      <p>Comptes inscrits sur la plateforme</p>
                    </div>
                    <span className={styles.compteur}>{developpeurs.length}</span>
                  </div>

                  {developpeurs.length === 0 ? (
                    <p className={styles.etatVide}>Aucun développeur.</p>
                  ) : (
                    <div className={styles.liste}>
                      {developpeurs.map((developpeur) => (
                        <article className={`${styles.ligneMembre} ${styles.ligneDeveloppeur}`} key={developpeur.idDeveloper}>
                          <div className={`${styles.avatarMembre} ${styles.avatarDeveloppeur}`}>
                            <Users size={19} aria-hidden="true" />
                          </div>
                          <div className={`${styles.detailsMembre} ${styles.detailsDeveloppeur}`}>
                            <strong>{developpeur.fullName}</strong>
                            <span>{developpeur.email}</span>
                          </div>
                          <button
                            type="button"
                            className={styles.boutonSupprimer}
                            onClick={() => supprimerDeveloppeur(developpeur)}
                            aria-label={`Supprimer le compte de ${developpeur.fullName}`}
                          >
                            <Trash2 size={16} aria-hidden="true" />
                            <span>Supprimer</span>
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {ongletActif === "offres" && (
                <section className={`${styles.panneau} ${styles.panneauOffres}`}>
                  <div className={styles.entetePanneau}>
                    <div>
                      <h2>Offres publiées</h2>
                      <p>Offres actuellement visibles sur la plateforme</p>
                    </div>
                    <span className={styles.compteur}>{offres.length}</span>
                  </div>

                  {offres.length === 0 ? (
                    <p className={styles.etatVide}>Aucune offre publiée.</p>
                  ) : (
                    <div className={styles.grilleOffres}>
                      {offres.map((offre) => (
                        <article className={styles.carteOffre} key={offre.idOffer}>
                          <div className={styles.enteteOffre}>
                            <div>
                              {offre.urgent && (
                                <span className="badge-urgent">Urgent</span>
                              )}
                              <h3>{offre.title}</h3>
                              <p>{offre.organization?.name || "Organisation non renseignée"}</p>
                            </div>
                            <BriefcaseBusiness size={20} aria-hidden="true" />
                          </div>

                          <div className={styles.infosOffre}>
                            <span>📍 {offre.city || "Non précisée"}</span>
                            <span>💼 {offre.contractType || "Non précisé"}</span>
                            <span>🏢 {offre.workMode || "Non précisé"}</span>
                          </div>

                          <p className={styles.descriptionOffre}>
                            {offre.description || "Aucune description disponible."}
                          </p>

                          <div className={styles.detailsOffre}>
                            <span>Niveau d’études : {offre.studyLevel || "Non renseigné"}</span>
                            <span>
                              Date de publication :{" "}
                              {offre.publicationDate
                                ? new Date(offre.publicationDate).toLocaleDateString("fr-FR")
                                : "Non renseignée"}
                            </span>
                            {offre.deadline && (
                              <span>
                                Date limite :{" "}
                                {new Date(offre.deadline).toLocaleDateString("fr-FR")}
                              </span>
                            )}
                          </div>

                          <div className={styles.piedOffre}>
                            <span className={styles.statutOffre}>{offre.status}</span>
                            {offre.urgent && <span className={styles.mentionUrgente}>Offre urgente</span>}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {ongletActif === "evaluations" && (
                <section className={`${styles.panneau} ${styles.panneauEvaluations}`}>
                  <EvaluationsAdmin />
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default Admin;
