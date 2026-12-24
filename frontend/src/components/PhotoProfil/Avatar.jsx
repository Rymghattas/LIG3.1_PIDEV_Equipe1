import { useState } from "react";
import { API_URL } from "../../api";

export default function Avatar({ type, id, children }) {
  const [absente, setAbsente] = useState(false);
  if (absente) return children;

  return (
    <img
      src={`${API_URL}/images/${type}/${id}`}
      alt=""
      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }}
      onError={() => setAbsente(true)}
    />
  );
}