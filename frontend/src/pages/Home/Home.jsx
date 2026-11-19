
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Send,
  Laptop,
  TrendingUp,
  BriefcaseBusiness
} from "lucide-react";

import SearchBar from "../../components/SearchBar/SearchOffer";
import OfferCard from "../../components/OfferCard/OfferCard";
import OfferFilters from "../../components/OfferFilters/OfferFilters";
import DeveloperCard from "../../components/DeveloperCard/DeveloperCard";

import { offers, developers } from "../../data";
import "./Home.css";

export default function Home() {

  const [query, setQuery] = useState("");

  const [filters, setFilters] = useState({
    city: "",
    contract: "",
    workMode: ""
  });

  const visibleOffers = useMemo(() =>
    offers.filter(o =>
      `${o.title} ${o.company} ${o.skills.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (!filters.city || o.city === filters.city) &&
      (!filters.contract || o.contract === filters.contract) &&
      (!filters.workMode || o.workMode === filters.workMode)
    ),
    [query, filters]
  );

  return (
    <div className="container home-page">

      <section className="hero">

        <div className="hero-copy">

          <span className="eyebrow">
            ✦ Votre prochaine opportunité vous attend
          </span>

          <h1>
            Trouvez votre<br />
            prochaine <span>opportunité</span>
          </h1>

          <p>
            Découvrez les offres qui correspondent à vos compétences.
          </p>

          <SearchBar
            value={query}
            onChange={setQuery}
            onSearch={() => {}}
          />

        </div>

        <div className="hero-art">
          <div className="art-circle">
            <Laptop size={110} />
            <span className="art-code">{"</>"}</span>
          </div>

          <div className="art-plant">✿</div>
        </div>

      </section>

      <section className="stats">

        <div>
          <Users />
          <strong>5K+</strong>
          <span>Développeurs</span>
        </div>

        <div>
          <BriefcaseBusiness />
          <strong>800+</strong>
          <span>Organisations</span>
        </div>

        <div>
          <TrendingUp />
          <strong>10K+</strong>
          <span>Opportunités</span>
        </div>

      </section>

      <section className="offers-layout">

        <OfferFilters
          filters={filters}
          setFilters={setFilters}
        />

        <div className="offer-list">

          <div className="section-heading">
            <h2 className="section-title">
              Offres récentes
              <small> ({visibleOffers.length} offres)</small>
            </h2>

            <Link to="/offers">
              Voir toutes →
            </Link>
          </div>

          {visibleOffers.length ? (
            visibleOffers.slice(0, 3).map(offer => (
              <OfferCard key={offer.id} offer={offer} />
            ))
          ) : (
            <p className="empty">
              Aucune offre ne correspond à votre recherche.
            </p>
          )}

        </div>

        <aside className="home-side">

          <div className="org-panel panel">

            <Users size={45} />

            <h3>Vous êtes une organisation ?</h3>

            <p>
              Trouvez les meilleurs développeurs pour vos projets.
            </p>

            <Link className="btn btn-outline" to="/developers">
              Rechercher des développeurs →
            </Link>

          </div>

          <div className="newsletter">

            <Send size={32} />

            <h3>Restez informé</h3>

            <p>
              Recevez les dernières offres directement dans votre boîte mail.
            </p>

            <form onSubmit={e => {
              e.preventDefault();
              alert("Merci pour votre inscription !");
            }}>
              <input
                type="email"
                placeholder="Votre email"
                required
              />

              <button className="btn">
                S'abonner
              </button>
            </form>

          </div>

        </aside>

      </section>

      <section className="bottom-grid">

        <div className="bottom-card panel">

          <h3>Pourquoi choisir DevConnect ?</h3>

          <div className="benefits">
            <span>✦ Développez votre carrière</span>
            <span>♧ Rejoignez une communauté</span>
            <span>⚡ Développez vos compétences</span>
          </div>

        </div>

        <div className="bottom-card cta">

          <h2>Prêt à passer à l'étape suivante ?</h2>

          <p>
            Rejoignez DevConnect et trouvez votre prochaine opportunité.
          </p>

          <Link className="btn" to="/offers">
            Découvrir les offres →
          </Link>

        </div>

      </section>

      <section className="featured-devs">

        <div className="section-heading">

          <h2 className="section-title">
            Développeurs recommandés
          </h2>

          <Link to="/developers">
            Voir tous →
          </Link>

        </div>

        <div className="developer-grid">
          {developers.slice(0, 2).map(developer => (
            <DeveloperCard
              key={developer.name}
              developer={developer}
            />
          ))}
        </div>

      </section>

    </div>
  );
}
