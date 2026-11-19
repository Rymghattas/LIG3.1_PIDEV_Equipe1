
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container page-space not-found">

      <h1>404</h1>

      <h2>Page introuvable</h2>

      <p>
        La page que vous cherchez n'existe pas.
      </p>

      <Link className="btn" to="/">
        Retour à l'accueil
      </Link>

    </div>
  );
}
