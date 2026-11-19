
import { useParams, Link } from "react-router-dom";
import { useState } from "react";

import { offers } from "../../data";
import "./Apply.css";

export default function Apply() {

  const { id } = useParams();

  const offer = offers.find(
    item => item.id === id
  );

  const [sent, setSent] = useState(false);

  function submit(e) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="container page-space">

      <div className="apply-wrap panel">

        <h1>Postuler à cette offre</h1>

        <p>
          {offer
            ? `${offer.title} – ${offer.company}`
            : "Créez votre compte DevConnect"}
        </p>

        {sent ? (

          <div className="success-message">
            Votre candidature a été préparée avec succès !

            <Link to="/offers">
              Retour aux offres
            </Link>
          </div>

        ) : (

          <form
            className="apply-form"
            onSubmit={submit}
          >

            <label>
              Nom complet
              <input
                required
                placeholder="Votre nom"
              />
            </label>

            <label>
              Email
              <input
                required
                type="email"
                placeholder="votre@email.com"
              />
            </label>

            <label>
              Lettre de motivation
              <textarea
                rows="5"
                placeholder="Pourquoi êtes-vous intéressé(e) ?"
              />
            </label>

            <label>
              Joindre votre CV
              <input
                type="file"
                accept=".pdf,.doc,.docx"
              />
            </label>

            <button className="btn">
              Envoyer ma candidature →
            </button>

          </form>

        )}

      </div>

    </div>
  );
}
