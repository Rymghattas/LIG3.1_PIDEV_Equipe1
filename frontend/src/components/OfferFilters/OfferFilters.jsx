
import "./OfferFilters.css";

export default function OfferFilters({ filters, setFilters }) {

  const update = (key, value) => {
    setFilters({
      ...filters,
      [key]: value
    });
  };

  return (
    <aside className="filters panel">

      <h3>☷ Filtres</h3>

      <label>
        Ville

        <select
          value={filters.city}
          onChange={e => update("city", e.target.value)}
        >
          <option value="">Toutes les villes</option>
          <option>Tunis</option>
          <option>Bizerte</option>
          <option>Sousse</option>
        </select>
      </label>

      <label>
        Type de contrat

        <select
          value={filters.contract}
          onChange={e => update("contract", e.target.value)}
        >
          <option value="">Tous</option>
          <option>CDI</option>
          <option>Stage</option>
          <option>Freelance</option>
        </select>
      </label>

      <label>
        Mode de travail

        <select
          value={filters.workMode}
          onChange={e => update("workMode", e.target.value)}
        >
          <option value="">Tous</option>
          <option>Présentiel</option>
          <option>Télétravail</option>
          <option>Hybride</option>
        </select>
      </label>

      <button
        className="btn btn-outline reset-btn"
        onClick={() =>
          setFilters({
            city: "",
            contract: "",
            workMode: ""
          })
        }
      >
        ↻ Réinitialiser
      </button>

    </aside>
  );
}
