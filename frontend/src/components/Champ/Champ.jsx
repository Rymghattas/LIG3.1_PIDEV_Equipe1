// Un champ de formulaire : label + saisie + message d'erreur.
// - type="textarea"  -> zone de texte
// - options=[...]    -> liste déroulante
// - sinon            -> input classique
function Champ({ label, name, type = "text", valeur, onChange, erreur, options, placeholder, maxLength }) {
  let saisie;

  if (options) {
    saisie = (
      <select name={name} value={valeur} onChange={onChange}>
        <option value="">Sélectionner</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    );
  } else if (type === "textarea") {
    saisie = (
      <textarea
        name={name}
        value={valeur}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
      />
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
