
import { Link, useParams } from "react-router-dom";
import { offers } from "../data";

export default function OfferDetails() {

  const { id } = useParams();

  const offer = offers.find(
    item => item.id === id
  );

  if (!offer) {
    return (
      <div className="container page-space">
        <h2>Offre introuvable</h2>
        <Link to="/offers">
          Retour aux offres
        </Link>
      </div>
    );
  }

  return (
    <div className="container page-space">

      <div className="panel detail-panel">

        <span className="tag">
          {offer.contract}
        </span>

        <h1>{offer.title}</h1>

        <h3>{offer.company}</h3>

        <p>
          {offer.city} · {offer.workMode}
        </p>

        <h3>Description du poste</h3>

        <p>{offer.description}</p>

        <h3>Compétences requises</h3>

        {offer.skills.map(skill => (
          <span className="tag" key={skill}>
            {skill}
          </span>
        ))}

        <div className="detail-action">
          <Link
            className="btn"
            to={`/apply/${offer.id}`}
          >
            Postuler maintenant →
          </Link>
        </div>

      </div>

    </div>
  );
}
