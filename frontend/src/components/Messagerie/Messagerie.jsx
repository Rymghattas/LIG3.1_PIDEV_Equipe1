import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../../api";
import "./Messagerie.css";

function normaliserRecherche(valeur) {
  return String(valeur || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function Messagerie({ user }) {
  const [interlocuteurs, setInterlocuteurs] = useState([]);
  const [selectionne, setSelectionne] = useState(null);
  const [recherche, setRecherche] = useState("");
  const [messages, setMessages] = useState([]);
  const [contenu, setContenu] = useState("");
  const [erreur, setErreur] = useState("");
  const [compteurs, setCompteurs] = useState({});
  const [chargement, setChargement] = useState(false);
  const location = useLocation();
  const senderId = location.state?.senderId;

  const currentUserId = user?.idUser || user?.user?.idUser;
  const rechercheNormalisee = normaliserRecherche(recherche.trim());
  const interlocuteursFiltres = interlocuteurs.filter((personne) =>
    normaliserRecherche(
      `${personne.nom} ${personne.user.email} ${personne.type}`
    ).includes(rechercheNormalisee)
  );
  const classeConversation =
    selectionne?.type === "Développeur"
      ? "messagerie-conversation-developpeur"
      : selectionne?.type === "Organisation"
        ? "messagerie-conversation-organisation"
        : "";

  async function chargerInterlocuteurs(idSelectionne = null) {
    try {
      setChargement(true);
      setErreur("");

      const [developers, organizations, conversations] =
        await Promise.all([
          api("/developers"),
          api("/organizations"),
          api("/messages/conversations"),
        ]);

      const profils = new Map();

      developers.forEach((d) => {
        if (d.user?.idUser) {
          profils.set(String(d.user.idUser), {
            user: d.user,
            nom: d.fullName || d.user.email,
            type: "Développeur",
          });
        }
      });

      organizations.forEach((o) => {
        if (o.user?.idUser) {
          profils.set(String(o.user.idUser), {
            user: o.user,
            nom: o.name || o.user.email,
            type: "Organisation",
          });
        }
      });

      const liste = [];
      const idsAjoutes = new Set();

      // Conversations existantes : ordre du backend
      conversations.forEach((conversationUser) => {
        const id = String(conversationUser.idUser);

        if (id !== String(currentUserId) && !idsAjoutes.has(id)) {
          const profil = profils.get(id);

          liste.push({
            user: conversationUser,
            nom: profil?.nom || conversationUser.email,
            type: profil?.type || "Utilisateur",
          });

          idsAjoutes.add(id);
        }
      });

      // Ajouter les utilisateurs sans conversation
      profils.forEach((profil, id) => {
        if (id !== String(currentUserId) && !idsAjoutes.has(id)) {
          liste.push(profil);
        }
      });

      setInterlocuteurs(liste);

      // Compteurs des messages non lus
      const resultats = await Promise.allSettled(
        liste.map(async (personne) => {
          const id = personne.user.idUser;
          const nombre = await api("/messages/unread/" + id);
          return { id: String(id), nombre };
        })
      );

      const nouveauxCompteurs = {};

      resultats.forEach((r) => {
        if (r.status === "fulfilled") {
          nouveauxCompteurs[r.value.id] = r.value.nombre;
        }
      });

      setCompteurs(nouveauxCompteurs);

      // Garder la conversation sélectionnée
      const idCible = senderId || idSelectionne;

      const cible =
        liste.find(
          (p) => String(p.user.idUser) === String(idCible)
        ) ||
        liste[0] ||
        null;
      setSelectionne(cible);

    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    if (user && currentUserId) {
      chargerInterlocuteurs();
    }
  }, [currentUserId]);

  // Charger l'historique
  useEffect(() => {
    if (!selectionne) {
      setMessages([]);
      return;
    }

    async function chargerConversation() {
      try {
        const id = selectionne.user.idUser;

        const donnees = await api("/messages/conversation/" + id);

        setMessages(donnees);

        setCompteurs((anciens) => ({
          ...anciens,
          [String(id)]: 0,
        }));
      } catch (e) {
        setErreur(e.message);
      }
    }

    chargerConversation();
  }, [selectionne]);

  // Envoyer un message
  async function envoyerMessage(e) {
    e.preventDefault();

    if (!contenu.trim() || !selectionne) return;

    try {
      const id = selectionne.user.idUser;

      await api("/messages/send", "POST", {
        recipientId: id,
        content: contenu.trim(),
      });

      setContenu("");

      // Recharger la liste et remonter cette conversation en haut
      await chargerInterlocuteurs(id);

    } catch (e) {
      setErreur(e.message);
    }
  }

  if (!user) {
    return <p className="page vide">Connectez-vous pour accéder à la messagerie.</p>;
  }

  return (
    <div className="page messagerie-page">
      <h1 className="titre-page messagerie-titre">
        Ma <span>messagerie</span>
      </h1>

      {erreur && <p className="erreur">{erreur}</p>}

      <div className="messagerie-container">

        <div className="messagerie-carte messagerie-liste">
          <h2>Mes conversations</h2>

          <input
            className="messagerie-recherche"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un développeur ou une organisation..."
            aria-label="Rechercher un développeur ou une organisation"
          />

          {chargement && <p>Chargement...</p>}

          {!chargement && interlocuteursFiltres.length === 0 && (
            <p>
              {interlocuteurs.length === 0
                ? "Aucun utilisateur disponible."
                : "Aucun développeur ou organisation ne correspond à votre recherche."}
            </p>
          )}

          {interlocuteursFiltres.map((personne) => {
            const id = personne.user.idUser;
            const nombreNonLus = compteurs[String(id)] || 0;
            const estSelectionnee =
              String(selectionne?.user?.idUser) === String(id);
            const classeType =
              personne.type === "Développeur"
                ? "messagerie-contact-developpeur"
                : personne.type === "Organisation"
                  ? "messagerie-contact-organisation"
                  : "";

            return (
              <button
                key={id}
                className={`messagerie-contact ${classeType} ${estSelectionnee ? "selectionne" : ""}`}
                onClick={() => {
                  setSelectionne(personne);
                  setErreur("");
                }}
              >
                <span className="messagerie-contact-infos">
                  <span className="messagerie-contact-nom">{personne.nom}</span>
                  <span className="messagerie-contact-type">{personne.type}</span>
                </span>

                {nombreNonLus > 0 && (
                  <span className="compteur-non-lus">
                    {nombreNonLus}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className={`messagerie-carte messagerie-conversation ${classeConversation}`}>
          {selectionne ? (
            <>
              <h2>Conversation avec {selectionne.nom}</h2>

              <div className="messagerie-messages">
                {messages.length === 0 && (
                  <p className="vide">
                    Aucun message. Commencez la conversation !
                  </p>
                )}

                {messages.map((m) => (
                  <div
                    key={m.idMessage}
                    className={
                      String(m.sender?.idUser) === String(currentUserId)
                        ? "messagerie-message message-envoye"
                        : "messagerie-message message-recu"
                    }
                  >
                    <p>{m.content}</p>
                    <small>
                      {m.sentAt
                        ? new Date(m.sentAt).toLocaleString("fr-FR")
                        : ""}

                      {String(m.sender?.idUser) === String(currentUserId) && (
                        <span className="statut-message">
                          {m.read ? " ✓✓ Lu" : " ✓ Envoyé"}
                        </span>
                      )}
                    </small>
                  </div>
                ))}
              </div>

              <form className="messagerie-form" onSubmit={envoyerMessage}>
                <input
                  value={contenu}
                  onChange={(e) => setContenu(e.target.value)}
                  placeholder="Écrire un message..."
                />

                <button type="submit" disabled={!contenu.trim()}>
                  Envoyer
                </button>
              </form>
            </>
          ) : (
            <p>Sélectionnez un utilisateur pour commencer une conversation.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Messagerie;
