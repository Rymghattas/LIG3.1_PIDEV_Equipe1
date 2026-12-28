
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import "./Chatbot.css";

const SUGGESTIONS = {
  DEVELOPPEUR: [
    "Comment créer un compte ?",
    "Comment compléter mon profil ?",
    "Comment ajouter mon CV ?",
    "Comment rechercher une offre ?",
    "Comment postuler à une offre ?",
    "Comment fonctionne le matching ?",
    "Comment suivre mes candidatures ?",
    "Comment contacter une organisation ?",
    "Comment consulter mes évaluations ?",
    "Comment recevoir les notifications ?"
  ],

  ORGANISATION: [
    "Comment créer un compte organisation ?",
    "Comment compléter mon profil ?",
    "Comment publier une offre ?",
    "Comment ajouter les compétences demandées ?",
    "Comment consulter les candidatures reçues ?",
    "Comment trouver un développeur ?",
    "Comment fonctionne le matching ?",
    "Comment contacter un développeur ?",
    "Comment gérer mes offres publiées ?",
    "Comment consulter les évaluations ?"
  ]
};

function Chatbot({ user }) {
  const [ouvert, setOuvert] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [chargement, setChargement] = useState(false);
  const [bulle, setBulle] = useState(false);

  // Suggestions selon le rôle de l'utilisateur
  const suggestions = SUGGESTIONS[user?.role] || [];

  // Messages du chatbot
  const [messages, setMessages] = useState([
    {
      auteur: "bot",
      texte:
        "Bonjour ! Je suis l'assistant intelligent DevOnDeck. Je peux vous aider à utiliser la plateforme, rechercher des offres, gérer vos candidatures et répondre à vos questions.",
      offres: [],
      suggestions: SUGGESTIONS[user?.role] || []
    }
  ]);

  // Mettre à jour les suggestions si le rôle change
  useEffect(() => {
    setMessages(anciens =>
      anciens.map((message, index) =>
        index === 0 && message.auteur === "bot"
          ? { ...message, suggestions }
          : message
      )
    );
  }, [user?.role]);

  // Afficher la bulle après 3 secondes
  useEffect(() => {
    let dejaVu = false;

    try {
      dejaVu = sessionStorage.getItem("chatbotVu") === "1";
    } catch (erreur) {
      console.error("Erreur sessionStorage :", erreur);
    }

    if (dejaVu) return;

    const afficher = setTimeout(() => {
      setBulle(true);
    }, 3000);

    const masquer = setTimeout(() => {
      setBulle(false);
    }, 15000);

    return () => {
      clearTimeout(afficher);
      clearTimeout(masquer);
    };
  }, []);

  // Marquer la bulle comme déjà vue
  function marquerCommeVu() {
    try {
      sessionStorage.setItem("chatbotVu", "1");
    } catch (erreur) {
      console.error("Erreur sessionStorage :", erreur);
    }
  }

  // Ouvrir et fermer le chatbot
  function basculer() {
    setOuvert(etat => !etat);
    setBulle(false);
    marquerCommeVu();
  }

  // Envoyer une question
  async function envoyer(texte) {
    const message = texte.trim();

    if (!message || chargement) return;

    setSaisie("");

    setMessages(anciens => [
      ...anciens,
      {
        auteur: "user",
        texte: message
      }
    ]);

    setChargement(true);

    try {
      const resultat = await api("/chatbot", "POST", {
        message: message,
        role: user?.role,
        userId: user?.idUser
      });

      setMessages(anciens => [
        ...anciens,
        {
          auteur: "bot",
          texte:
            resultat?.reponse ||
            "Je n'ai pas trouvé une réponse à votre question.",
          offres: resultat?.offres || [],
          suggestions: resultat?.suggestions || suggestions
        }
      ]);
    } catch (erreur) {
      console.error("Erreur chatbot :", erreur);

      setMessages(anciens => [
        ...anciens,
        {
          auteur: "bot",
          texte:
            "Une erreur est survenue. Vérifiez votre connexion et réessayez.",
          offres: [],
          suggestions: suggestions
        }
      ]);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="chatbot">

      {/* Bulle d'invitation */}
      {bulle && !ouvert && (
        <div className="chatbot-bulle">

          <span onClick={basculer}>
            👋 Besoin d'aide ?
            Je suis là pour vous aider !
          </span>

          <button
            type="button"
            onClick={() => {
              setBulle(false);
              marquerCommeVu();
            }}
            aria-label="Fermer la bulle"
          >
            ×
          </button>

        </div>
      )}

      {/* Bouton flottant */}
      <button
        type="button"
        className="chatbot-button"
        onClick={basculer}
      >
        {ouvert ? "✕ Fermer" : "💬 Assistant"}
      </button>

      {/* Fenêtre du chatbot */}
      {ouvert && (
        <div className="chatbot-window">

          {/* En-tête */}
          <div className="chatbot-header">

            <div className="chatbot-avatar">
              D
            </div>

            <div>
              <h3>Assistant DevOnDeck</h3>
              <span>En ligne • À votre service</span>
            </div>

          </div>

          {/* Messages */}
          <div className="chatbot-messages">

            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.auteur === "user"
                    ? "message user-message"
                    : "message bot-message"
                }
              >

                <p>{m.texte}</p>

                {/* Offres recommandées */}
                {m.offres?.map(o => (
                  <Link
                    key={o.idOffer}
                    to={"/offres/" + o.idOffer}
                    className="chatbot-offer"
                    onClick={() => setOuvert(false)}
                  >
                    <strong>{o.titre}</strong>

                    <span>{o.organisation}</span>

                    <span>
                      {o.ville || "Ville non précisée"}
                    </span>

                    <b>
                      Compatibilité : {o.score}%
                    </b>
                  </Link>
                ))}

                {/* Suggestions */}
                {i === messages.length - 1 &&
                  m.auteur === "bot" &&
                  m.suggestions?.length > 0 && (

                    <div className="chatbot-suggestions">

                      {m.suggestions.map(s => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => envoyer(s)}
                          disabled={chargement}
                        >
                          {s}
                        </button>
                      ))}

                    </div>
                  )}

              </div>
            ))}

            {/* Indicateur de chargement */}
            {chargement && (
              <p className="typing">
                L'assistant écrit...
              </p>
            )}

          </div>

          {/* Formulaire d'envoi */}
          <form
            className="chatbot-form"
            onSubmit={e => {
              e.preventDefault();
              envoyer(saisie);
            }}
          >

            <input
              type="text"
              value={saisie}
              onChange={e => setSaisie(e.target.value)}
              placeholder="Posez votre question..."
              maxLength={300}
              disabled={chargement}
            />

            <button
              type="submit"
              disabled={chargement || !saisie.trim()}
              aria-label="Envoyer le message"
            >
              ➤
            </button>

          </form>

        </div>
      )}

    </div>
  );
}

export default Chatbot;
