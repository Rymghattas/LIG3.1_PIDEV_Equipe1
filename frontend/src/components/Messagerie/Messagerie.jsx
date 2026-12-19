
import { useEffect, useState } from "react";
import { api } from "../../api";
import "./Messagerie.css";

function Messagerie({ user }) {
  const [interlocuteurs, setInterlocuteurs] = useState([]);
  const [selectionne, setSelectionne] = useState(null);
  const [messages, setMessages] = useState([]);
  const [contenu, setContenu] = useState("");
  const [erreur, setErreur] = useState("");
  const [compteurs, setCompteurs] = useState({});

  const estOrganisation = user?.role === "ORGANISATION";
  const currentUserId = user?.idUser || user?.user?.idUser;

  // Charger les interlocuteurs selon le rôle
  useEffect(() => {
    if (!user) return;

    const endpoint = estOrganisation ? "/developers" : "/organizations";

    api(endpoint)
      .then((donnees) => setInterlocuteurs(donnees))
      .catch((e) => setErreur(e.message));
  }, [user, estOrganisation]);

  // Charger le nombre de messages non lus
  async function chargerCompteurs() {
    if (estOrganisation) return;

    try {
      const nouveauxCompteurs = {};

      for (const personne of interlocuteurs) {
        const id = personne.user?.idUser;

        if (id) {
          const nombre = await api("/messages/unread/" + id);

          console.log(
            "Organisation :",
            id,
            "| Messages non lus :",
            nombre
          );

          nouveauxCompteurs[id] = nombre;
        }
      }

      setCompteurs(nouveauxCompteurs);
    } catch (e) {
      console.error("Erreur compteur :", e);
      setErreur(e.message);
    }
  }

  useEffect(() => {
    if (interlocuteurs.length > 0) {
      chargerCompteurs();
    }
  }, [interlocuteurs, estOrganisation]);

  // Charger la conversation sélectionnée
  useEffect(() => {
    if (!selectionne) {
      setMessages([]);
      return;
    }

    api("/messages/conversation/" + selectionne.user.idUser)
      .then(async (donnees) => {
        setMessages(donnees);

        if (!estOrganisation) {
          const id = selectionne.user.idUser;
          const nombre = await api("/messages/unread/" + id);

          console.log("Après ouverture :", id, nombre);

          setCompteurs((anciens) => ({
            ...anciens,
            [id]: nombre,
          }));
        }
      })
      .catch((e) => {
        console.error("Erreur conversation :", e);
        setErreur(e.message);
      });
  }, [selectionne]);

  // Envoyer un message
  async function envoyerMessage(e) {
    e.preventDefault();

    if (!contenu.trim() || !selectionne) return;

    try {
      await api("/messages/send", "POST", {
        recipientId: selectionne.user.idUser,
        content: contenu,
      });

      setContenu("");

      const donnees = await api(
        "/messages/conversation/" + selectionne.user.idUser
      );

      setMessages(donnees);
      await chargerCompteurs();
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (!user) {
    return <p>Connectez-vous pour accéder à la messagerie.</p>;
  }

  return (
    <div className="page messagerie-page">
      <h1 className="titre-page messagerie-titre">
        Ma <span>messagerie</span>
      </h1>

      {erreur && <p className="erreur">{erreur}</p>}

      <div className="messagerie-container">
        <div className="messagerie-carte messagerie-liste">
          <h2>
            {estOrganisation ? "Développeurs" : "Organisations"}
          </h2>

          {interlocuteurs.map((personne) => {
            const id = personne.user?.idUser;
            const nombreNonLus = compteurs[id] || 0;

            return (
              <button
                key={
                  estOrganisation
                    ? personne.idDeveloper
                    : personne.idOrganization
                }
                className={
                  selectionne?.user?.idUser === id ? "selectionne" : ""
                }
                onClick={() => {
                  setSelectionne(personne);
                  setErreur("");
                }}
              >
                {estOrganisation ? personne.fullName : personne.name}

                {!estOrganisation && nombreNonLus > 0 && (
                  <span className="compteur-non-lus">
                    {nombreNonLus}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="messagerie-carte messagerie-conversation">
          {selectionne ? (
            <>
              <h2>
                Conversation avec{" "}
                {estOrganisation
                  ? selectionne.fullName
                  : selectionne.name}
              </h2>

              <div className="messagerie-messages">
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

                <button type="submit">Envoyer</button>
              </form>
            </>
          ) : (
            <p>
              Sélectionnez{" "}
              {estOrganisation ? "un développeur" : "une organisation"}{" "}
              pour commencer une conversation.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Messagerie;

