// Un champ de formulaire : label + saisie + message d'erreur.
// - type="textarea"  -> zone de texte
// - options=[...]    -> liste déroulante
// - sinon            -> input classique

/*T9bel barcha paramètres (Props)*/
/*label=>Titre du champ
name=>	Nom du champ
type=>	Type de saisie
valeur=>	Valeur actuelle
onChange=>	Fonction ki valeur tetbadel
erreur=>	Message d'erreur
options=>	Liste des choix
placeholder=>	Texte indicatif
maxLength=>	Nombre maximum de caractères*/
function Champ({ label, name, type = "text", valeur, onChange, erreur, options, placeholder, maxLength }) {
  let saisie;
  /*Bech n7ottou fiha l'élément elli bech naffichiw: soit select, soit textarea, soit input.

Ya3ni saisie تتبدّل حسب condition.*/

  if (options) {
    saisie = (
      <select name={name} value={valeur} onChange={onChange}>
        <option value="">Sélectionner</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      /*const options = ["Tunis", "Sousse", "Sfax"];*/
      /*trajaahom lista :*/
    );
  } else if (type === "textarea") {
    saisie = (
      <textarea
        name={name}
        value={valeur}
        onChange={onChange}/*onChange	Ki utilisateur ybaddel texte*/
        placeholder={placeholder}
        maxLength={maxLength}
      />
      /*hedhi kima l dercreption*/
    );
  } else {
    saisie = (
      <input
        type={type}
        name={name}
        value={valeur}
        onChange={onChange}
        placeholder={placeholder}
      />
      /*champ saisir un nom*/
    );
  }

  return (
    <label>
      {label}
      {saisie}
      {erreur && <span className="erreur">{erreur}</span>}
    </label>
  );
}

export default Champ;
