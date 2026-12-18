import { useEffect, useState } from "react";
import { api } from "../../api";
import Champ from "../Champ/Champ";
import { villes, contrats, modes, niveaux } from "../Data/Listes";
/*page fiha organisation tpublié offre, tchouf el offres mte3ha w tfasakhhom.*/
const formVide = {
  title: "", city: "", workMode: "", contractType: "", studyLevel: "", skills: "", description: "", urgent: false,
};

function PublierOffre({ user }) {                // el component, ye5ou el user el connecté
  const [form, setForm] = useState(formVide);    // valeurs mta3 el formulaire
  const [erreurs, setErreurs] = useState({});    // erreurs mta3 validation
  const [message, setMessage] = useState("");    // message lel user
  const [mesOffres, setMesOffres] = useState([]); // liste mta3 offres, fergha fel bidaya

  // Offres déjà publiées par cette organisation
    useEffect(() => {                                   // tekhdem ki tet7all el page
    api("/offers/organization/" + user.idOrganization) // notlbou offres mta3 el organisation
      .then((donnees) => setMesOffres(donnees))        // ken nej7et, n7otouhom fel state
      .catch((e) => setMessage(e.message));            // ken fchlet, nwarriw el erreur
  }, [user]);                                          // t3awed ken user tbaddel

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  /*Tkhalli el champs lkol kima homa (...form) w tbaddel ken el champ eli tekteb fih.*/

<<<<<<< HEAD
    async function publier(e) {          // async khater fiha await
    e.preventDefault();                // nmen3ou el page tet7all men jdid
=======
  // Marquer / démarquer une offre comme « Urgent »
  async function changerUrgence(offre) {
    setMessage("");
    try {
      const modifiee = await api("/offers/" + offre.idOffer + "/urgent", "PUT", {
        urgent: !offre.urgent,
      });
      setMesOffres(
        mesOffres.map((o) => (o.idOffer === offre.idOffer ? { ...o, urgent: modifiee.urgent } : o))
      );
      setMessage(modifiee.urgent
        ? "L'offre est maintenant signalée comme urgente."
        : "La mention « Urgent » a été retirée.");
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  async function publier(e) {
    e.preventDefault();
>>>>>>> af41cfd4be49ec52570255b71138213486d818e9

    const nouvellesErreurs = {};       // objet fergh lel erreurs
    if (form.title.trim().length < 3) nouvellesErreurs.title = "Le titre est obligatoire."; // trim tna7i el espaces
    if (form.city === "") nouvellesErreurs.city = "Choisissez une ville.";                  // ma5tarch ville
    if (form.workMode === "") nouvellesErreurs.workMode = "Choisissez un mode de travail."; // ma5tarch mode
    if (form.contractType === "") nouvellesErreurs.contractType = "Choisissez un type de contrat."; // ma5tarch contrat
    if (form.studyLevel === "") nouvellesErreurs.studyLevel = "Choisissez un niveau.";      // ma5tarch niveau
    if (form.description.trim().length < 20) nouvellesErreurs.description = "Au moins 20 caractères."; // description 9sira
    setErreurs(nouvellesErreurs);                              // nwarriw el erreurs
    if (Object.keys(nouvellesErreurs).length > 0) return;      // ken fama erreur, nwa9fou

    /*njarbou l envoi lel backend*/
    try {
      // texte "React, SQL" -> tableau de noms, bla doublons w bla cases fergha
      const nomsSkills = [...new Set(
        form.skills
          .split(",")
          .map((competence) => competence.trim())
          .filter((competence) => competence !== "")
      )];

      // 1) nesna3ou el offre
      const offre = await api("/offers", "POST", {
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city,
        workMode: form.workMode,
        contractType: form.contractType,
        studyLevel: form.studyLevel,
        status: "PUBLIEE",
        urgent: form.urgent,
        organization: { idOrganization: user.idOrganization },
      });

      // 2) kol compétence: ken mawjouda nesta3mlouha, sinon nécriouha, w nrabtouha bel offre
      if (nomsSkills.length > 0) {
        const toutesLesSkills = await api("/skills");

        for (const nomSkill of nomsSkills) {
          let skill = toutesLesSkills.find(
            (element) =>
              element.name.trim().toLocaleLowerCase("fr") ===
              nomSkill.toLocaleLowerCase("fr")
          );

          if (!skill) {
            skill = await api("/skills", "POST", {
              name: nomSkill,
              category: "Compétence",
            });
            toutesLesSkills.push(skill);
          }

          await api("/offer-skills", "POST", {
            offer: { idOffer: offre.idOffer },
            skill: { idSkill: skill.idSkill },
            isRequired: true,
          });
        }
      }

      setMesOffres([{ ...offre, skills: nomsSkills }, ...mesOffres]); // el offre el jdida fi awel el liste
      setForm(formVide);                                              // nfarghou el formulaire
      setMessage("Votre offre a été publiée.");
    } catch (erreur) {                       // ken saret mochkla
      setMessage(erreur.message);
    }
  }

    async function supprimer(offre) {                    // te5ou el offre eli bech titfasa5
    setMessage("");                                    // nfas5ou el message el 9dim
    try {
      await api("/offers/" + offre.idOffer, "DELETE"); // nfas5ouha men el backend
      setMesOffres(mesOffres.filter((o) => o.idOffer !== offre.idOffer)); // nkhalliw el offres lo5rin
      setMessage("L'offre a été supprimée.");
    } catch (erreur) {
      setMessage(erreur.message);
    }
  }

  return (
    <div className="page page-etroite">
      <h1 className="titre-page">
        Publier une <span>offre</span>
      </h1>
      <p className="sous-titre-page">Renseignez les informations de votre offre.</p>

      <div className="carte">
        <form className="formulaire" onSubmit={publier} noValidate>
          <Champ label="Titre du poste" name="title" valeur={form.title} onChange={changer} erreur={erreurs.title} placeholder="Ex : Développeur React" />

          <div className="deux-colonnes">
            <Champ label="Ville" name="city" options={villes} valeur={form.city} onChange={changer} erreur={erreurs.city} />
            <Champ label="Mode de travail" name="workMode" options={modes} valeur={form.workMode} onChange={changer} erreur={erreurs.workMode} />
            <Champ label="Type de contrat" name="contractType" options={contrats} valeur={form.contractType} onChange={changer} erreur={erreurs.contractType} />
            <Champ label="Niveau d'étude" name="studyLevel" options={niveaux} valeur={form.studyLevel} onChange={changer} erreur={erreurs.studyLevel} />
          </div>

          <Champ label="Compétences (séparées par des virgules)" name="skills" valeur={form.skills} onChange={changer} placeholder="React, Node.js, SQL" />
          <Champ label="Description" name="description" type="textarea" valeur={form.description} onChange={changer} erreur={erreurs.description} />

          <label className="case-urgent">
            <input
              type="checkbox"
              checked={form.urgent}
              onChange={(e) => setForm({ ...form, urgent: e.target.checked })}
            />
            Signaler cette offre comme urgente
          </label>

          {message && <p className="succes">{message}</p>}

          <button type="submit" className="btn">Publier l'offre</button>
        </form>
      </div>

      <div className="carte" style={{ marginTop: 25 }}>
        <h2>Mes offres publiées ({mesOffres.length})</h2>

        {mesOffres.length === 0 && <p className="vide">Vous n'avez publié aucune offre.</p>}

        {mesOffres.map((offre) => (
          <div className="ligne" key={offre.idOffer}>
            <div>
              <strong>{offre.title}</strong>{" "}
              {offre.urgent && <span className="badge-urgent">Urgent</span>}
              <small>{offre.city} · {offre.contractType}</small>
            </div>
            <div className="actions-ligne">
              <button className="btn btn-petit btn-secondaire" onClick={() => changerUrgence(offre)}>
                {offre.urgent ? "Retirer « Urgent »" : "Marquer urgent"}
              </button>
              <button className="btn btn-petit btn-danger" onClick={() => supprimer(offre)}>
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PublierOffre;