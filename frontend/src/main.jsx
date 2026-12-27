//Point d'entrée de React.

import { StrictMode } from 'react' //un outil de développement React qui aide à détecter certains problèmes.
import { createRoot } from 'react-dom/client' //permet de monter l'application React dans la page HTML.
import './index.css'
import App from './App.jsx'  //On importe le composant principal

createRoot(document.getElementById('root')).render( //On récupère l'élément HTML qui possède l'identifiant root.
  //.render():On demande à React d'afficher le composant App dans cet élément.
  <StrictMode>
    <App />
  </StrictMode>,
)
