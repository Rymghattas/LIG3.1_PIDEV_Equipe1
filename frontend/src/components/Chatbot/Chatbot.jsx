import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";

const SUGGESTIONS = {
  DEVELOPPEUR: [
    "Comment postuler ?",
    "Recommande-moi des offres",
    "Anonymat de ma candidature",
    "Évaluations",
  ],
  ORGANISATION: [
    "Comment publier une offre ?",
    "Candidatures reçues",
    "Anonymat des candidats",
    "Évaluations",
  ],
};

function Chatbot({ user }) {
  const [ouvert, setOuvert] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [messages, setMessages] = useState([
    {
      auteur: "bot",
      texte: "Bonjour ! Je suis l'assistant DevOnDeck. Comment puis-je vous aider ?",
      suggestions: SUGGESTIONS[user?.role] || [],
      offres: [],
    },
  ]);
  const bas = useRef(null);

    const [bulle, setBulle] = useState(false);

  // Bulle d'invitation : une seule fois par session, après 3 secondes
  useEffect(() => {
    let dejaVu = false;
    try {
      dejaVu = sessionStorage.getItem("chatbotVu") === "1";
    } catch {
      /* stockage indisponible : on affiche la bulle */
    }
    if (dejaVu) return;

    const afficher = setTimeout(() => setBulle(true), 3000);
    const masquer = setTimeout(() => setBulle(false), 15000);

    return () => {
      clearTimeout(afficher);
      clearTimeout(masquer);
    };
  }, []);

  // Permet au menu d'ouvrir le chatbot
  useEffect(() => {
    function ouvrir() {
      setOuvert(true);
      setBulle(false);
    }
    window.addEventListener("ouvrir-chatbot", ouvrir);
    return () => window.removeEventListener("ouvrir-chatbot", ouvrir);
  }, []);

  function basculer() {
    setOuvert((o) => !o);
    setBulle(false);
    try {
      sessionStorage.setItem("chatbotVu", "1");
    } catch {
      /* ignoré */
    }
  }

  const texteBulle =
    user?.role === "DEVELOPPEUR"
      ? "👋 Besoin d'aide ? Je peux vous recommander des offres !"
      : "👋 Besoin d'aide ? Demandez-moi comment gérer vos candidatures.";

  useEffect(() => {
    bas.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, ouvert]);

  async function envoyer(texte) {
    const message = texte.trim();
    if (!message || envoi) return;

    setSaisie("");
    setMessages((m) => [...m, { auteur: "user", texte: message }]);
    setEnvoi(true);

    try {
      const r = await api("/chatbot", "POST", { message });
      setMessages((m) => [
        ...m,
        {
          auteur: "bot",
          texte: r.reponse,
          suggestions: r.suggestions || [],
          offres: r.offres || [],
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { auteur: "bot", texte: e.message, suggestions: [], offres: [] },
      ]);
    } finally {
      setEnvoi(false);
    }
  }

  const violet = "#5146a5";

  return (
    <>
            <style>{`
        @keyframes chatbot-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(81, 70, 165, 0.55); }
          70%  { box-shadow: 0 0 0 16px rgba(81, 70, 165, 0); }
          100% { box-shadow: 0 0 0 0 rgba(81, 70, 165, 0); }
        }
      `}</style>

      {/* Bulle d'invitation */}
      {bulle && !ouvert && (
        <div
          style={{
            position: "fixed", right: 24, bottom: 88, maxWidth: 260, padding: "12px 14px",
            background: "white", border: "1px solid #e5e2ef", borderRadius: 14,
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)", zIndex: 1000,
            display: "flex", gap: 8, alignItems: "flex-start",
          }}
        >
          <span
            onClick={basculer}
            style={{ cursor: "pointer", fontSize: 14, color: "#29263d", lineHeight: 1.4 }}
          >
            {texteBulle}
          </span>
          <button
            onClick={() => setBulle(false)}
            aria-label="Fermer"
            style={{ border: "none", background: "none", cursor: "pointer", color: "#888", fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {/* Bouton flottant */}
      <button
        onClick={basculer}
        aria-label="Ouvrir l'assistant"
        style={{
          position: "fixed", right: 24, bottom: 24, height: 52,
          padding: ouvert ? "0 20px" : "0 22px", borderRadius: 26, border: "none",
          background: violet, color: "white", fontSize: 15, fontWeight: 600,
          cursor: "pointer", zIndex: 1000,
          boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
          animation: ouvert ? "none" : "chatbot-pulse 2s infinite",
        }}
      >
        {ouvert ? "✕ Fermer" : "💬 Assistant"}
      </button>

      {ouvert && (
        <div
          style={{
            position: "fixed", right: 24, bottom: 92, width: 360, maxWidth: "calc(100vw - 32px)",
            height: 500, maxHeight: "calc(100vh - 120px)", background: "white",
            borderRadius: 16, boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
            display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 1000,
          }}
        >
          <div style={{ background: violet, color: "white", padding: "14px 16px", fontWeight: 700 }}>
            Assistant DevOnDeck
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 14, background: "#f6f5fa" }}>
            {messages.map((m, i) => (
              <div key={i} style={{ marginBottom: 12, textAlign: m.auteur === "user" ? "right" : "left" }}>
                <div
                  style={{
                    display: "inline-block", maxWidth: "85%", padding: "9px 13px", borderRadius: 14,
                    fontSize: 14, lineHeight: 1.5, textAlign: "left",
                    background: m.auteur === "user" ? violet : "white",
                    color: m.auteur === "user" ? "white" : "#333",
                    border: m.auteur === "user" ? "none" : "1px solid #e5e2ef",
                  }}
                >
                  {m.texte}
                </div>

                {/* Offres recommandées */}
                {m.offres?.map((o) => (
                  <Link
                    key={o.idOffer}
                    to={"/offres/" + o.idOffer}
                    onClick={() => setOuvert(false)}
                    style={{
                      display: "block", marginTop: 8, padding: "10px 12px", background: "white",
                      border: "1px solid #e5e2ef", borderRadius: 12, textDecoration: "none",
                      textAlign: "left", color: "#29263d",
                    }}
                  >
                    <strong style={{ fontSize: 14 }}>{o.titre}</strong>
                    <div style={{ fontSize: 12, color: "#777" }}>
                      {o.organisation} · {o.ville || "Ville non précisée"}
                    </div>
                    <div style={{ fontSize: 12, color: violet, fontWeight: 600 }}>
                      Compatibilité : {o.score} %
                    </div>
                  </Link>
                ))}

                {/* Suggestions cliquables */}
                {m.suggestions?.length > 0 && i === messages.length - 1 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => envoyer(s)}
                        style={{
                          border: "1px solid " + violet, background: "white", color: violet,
                          borderRadius: 16, padding: "5px 11px", fontSize: 12, cursor: "pointer",
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {envoi && <p style={{ color: "#888", fontSize: 13 }}>L'assistant écrit...</p>}
            <div ref={bas} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); envoyer(saisie); }}
            style={{ display: "flex", gap: 8, padding: 10, borderTop: "1px solid #eee" }}
          >
            <input
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Posez votre question..."
              maxLength={300}
              style={{ flex: 1, padding: "9px 12px", border: "1px solid #d8dce8", borderRadius: 20 }}
            />
            <button
              type="submit"
              disabled={envoi}
              style={{
                border: "none", background: violet, color: "white",
                borderRadius: 20, padding: "0 16px", cursor: "pointer",
              }}
            >
              Envoyer
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default Chatbot;