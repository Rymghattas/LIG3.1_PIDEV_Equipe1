
import { useState } from "react";

import OfferCard from "../components/OfferCard/OfferCard";
import OfferFilters from "../components/OfferFilters/OfferFilters";

import { offers } from "../data";

export default function Offers() {

  const [filters, setFilters] = useState({
    city: "",
    contract: "",
    workMode: ""
  });

  const filtered = offers.filter(offer =>
    (!filters.city || offer.city === filters.city) &&
    (!filters.contract || offer.contract === filters.contract) &&
    (!filters.workMode || offer.workMode === filters.workMode)
  );

  return (
    <div className="container page-space">

      <h1 className="section-title">
        Toutes les opportunités
      </h1>

      <div className="offers-layout simple-layout">

        <OfferFilters
          filters={filters}
          setFilters={setFilters}
        />

        <div className="offer-list">

          {filtered.map(offer => (
            <OfferCard
              key={offer.id}
              offer={offer}
            />
          ))}

        </div>

      </div>

    </div>
  );
}
