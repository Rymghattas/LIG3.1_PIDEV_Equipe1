import styles from "./Matching.module.css";

function SkillList({ skills, type, emptyText }) {
  const elements = Array.isArray(skills) ? skills : [];

  return (
    <section className={styles.skillSection}>
      <h3>{type}</h3>
      {elements.length === 0 ? (
        <p className={styles.emptyList}>{emptyText}</p>
      ) : (
        <div className={styles.skillTags}>
          {elements.map((skill) => (
            <span
              key={skill}
              className={`${styles.skillBadge} ${styles[type === "Compétences correspondantes"
                ? "matched"
                : type === "Compétences manquantes"
                  ? "missing"
                  : "neutral"]}`}
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

function MatchingDetails({ result }) {
  if (!result) return null;

  if (!result.matchable) {
    return (
      <div className={styles.details}>
        <p className={styles.notMatchableMessage}>
          {result.explanation || "Le matching n'est pas calculable pour cette offre."}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.details}>
      <p className={styles.explanation}>{result.explanation}</p>

      <div className={styles.skillGrid}>
        <SkillList
          skills={result.matchedSkills}
          type="Compétences correspondantes"
          emptyText="Aucune compétence correspondante."
        />
        <SkillList
          skills={result.missingSkills}
          type="Compétences manquantes"
          emptyText="Aucune compétence obligatoire manquante."
        />
      </div>

      <section className={styles.recommendations}>
        <h3>Recommandations personnalisées</h3>
        {!Array.isArray(result.recommendations) || result.recommendations.length === 0 ? (
          <p className={styles.emptyList}>
            Aucune recommandation nécessaire pour le moment.
          </p>
        ) : (
          <div className={styles.recommendationList}>
            {result.recommendations.map((recommendation, index) => (
              <article
                className={styles.recommendationCard}
                key={`${recommendation.skill}-${recommendation.type}-${index}`}
              >
                <div className={styles.recommendationHeader}>
                  <strong>{recommendation.title}</strong>
                  <span className={styles.recommendationType}>
                    {recommendation.type}
                  </span>
                </div>
                <small>{recommendation.skill}</small>
                <p>{recommendation.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MatchingDetails;
