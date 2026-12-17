import styles from "./Matching.module.css";

function MatchingBadge({ result }) {
  if (!result) {
    return (
      <span className={styles.loading}>
        Chargement du matching...
      </span>
    );
  }

  if (!result.matchable) {
    return (
      <span className={styles.notMatchable}>
        Matching non calculable
      </span>
    );
  }

  const score = Math.max(0, Math.min(100, result.score ?? 0));

  return (
    <div className={styles.badgeContainer}>
      <span className={`${styles.scoreBadge} ${score === 0 ? styles.zeroScore : ""}`}>
        {score} % de compatibilité
      </span>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-label="Compatibilité"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={score}
      >
        <div
          className={styles.progressValue}
          style={{ width: `${score}%` }}
        />
      </div>
      <small className={styles.skillCount}>
        {result.matchedSkillCount} / {result.requiredSkillCount} compétences obligatoires
      </small>
    </div>
  );
}

export default MatchingBadge;
