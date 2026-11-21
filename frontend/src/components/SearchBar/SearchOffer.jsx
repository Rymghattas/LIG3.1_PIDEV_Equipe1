
import { Search } from "lucide-react";
import "./SearchOffer.css";

export default function SearchBar({
  value,
  onChange,
  onSearch,
  placeholder = "Poste, compétence, mot-clé..."
}) {
  return (
    <form
      className="searchbar"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.();
      }}
    >
      <Search size={21} />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />

      <button className="btn" type="submit">
        Rechercher
      </button>
    </form>
  );
}
