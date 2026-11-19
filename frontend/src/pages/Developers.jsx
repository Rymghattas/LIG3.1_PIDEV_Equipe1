
import { useState } from "react";
import { Search } from "lucide-react";

import DeveloperCard from "../components/DeveloperCard/DeveloperCard";
import { developers } from "../data";

export default function Developers() {

  const [query, setQuery] = useState("");

  const filtered = developers.filter(developer =>
    `${developer.name} ${developer.role} ${developer.skills.join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <div className="container page-space">

      <h1 className="section-title">
        Recherche des développeurs
      </h1>

      <div className="searchbar dev-search">

        <Search />

        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Compétence, technologie, nom..."
        />

      </div>

      <div className="developer-list">

        {filtered.map(developer => (
          <DeveloperCard
            key={developer.name}
            developer={developer}
          />
        ))}

      </div>

    </div>
  );
}
