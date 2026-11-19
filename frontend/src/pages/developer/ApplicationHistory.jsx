
import React, { useEffect, useState } from "react";
import { getMyApplications } from "../../services/applicationService";
import StatusBadge from "../../components/StatusBadge";

function ApplicationHistory() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Charger l'historique au chargement de la page
  useEffect(() => {
    const loadApplications = async () => {
      try {
        const data = await getMyApplications();
        setApplications(data);
      } catch (err) {
        setError("Impossible de charger les candidatures.");
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="application-history">
      <h2>Historique de mes candidatures</h2>

      {applications.length === 0 ? (
        <p>Vous n'avez pas encore postulé à une offre.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Offre</th>
              <th>Organisation</th>
              <th>Date de candidature</th>
              <th>Statut</th>
            </tr>
          </thead>

          <tbody>
            {applications.map((application) => (
              <tr key={application.id}>
                <td>{application.offerTitle}</td>
                <td>{application.organizationName}</td>
                <td>{application.applicationDate}</td>
                <td>
                  <StatusBadge status={application.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ApplicationHistory;
