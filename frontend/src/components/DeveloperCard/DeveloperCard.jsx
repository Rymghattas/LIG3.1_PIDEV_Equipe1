
import { MapPin, UserRound } from "lucide-react";
import "./DeveloperCard.css";

export default function DeveloperCard({ developer }) {
  return (
    <article className="developer-card panel">

      <div className="avatar">
        <UserRound size={30} />
      </div>

      <div className="developer-info">

        <h3>{developer.name}</h3>

        <p>{developer.role}</p>

        <span>
          <MapPin size={14} />
          {developer.city}
        </span>

        <div>
          {developer.skills.map(skill => (
            <small className="tag" key={skill}>
              {skill}
            </small>
          ))}
        </div>

      </div>

      <button className="btn btn-outline">
        Voir profil →
      </button>

    </article>
  );
}
