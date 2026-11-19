
import { Link } from "react-router-dom";
import {
  Building2,
  MapPin,
  BriefcaseBusiness,
  CalendarDays
} from "lucide-react";

import "./OfferCard.css";

export default function OfferCard({ offer }) {
  return (
    <article className="offer-card panel">

      <div className="offer-icon">
        <Building2 size={34} />
      </div>

      <div className="offer-main">

        <h3>{offer.title}</h3>

        <p className="company">
          {offer.company}
        </p>

        <div className="offer-meta">

          <span>
            <MapPin size={14} />
            {offer.city}
          </span>

          <span>
            <BriefcaseBusiness size={14} />
            {offer.contract}
          </span>

          <span>{offer.workMode}</span>

        </div>

        <div>
          {offer.skills.map(skill => (
            <span className="tag" key={skill}>
              {skill}
            </span>
          ))}
        </div>

      </div>

      <div className="offer-side">

        <span className="posted">
          <CalendarDays size={14} />
          Publié {offer.posted}
        </span>

        <Link
          className="btn"
          to={`/offers/${offer.id}`}
        >
          Voir détails →
        </Link>

      </div>

    </article>
  );
}
