
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";

/*page el notifications: tjib el liste mel backend, el non lues b couleur, clic = marquer lue*/
function Notifications({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  // id de la table users (nafs el id eli yesta3mlou el Header)
  const idUser = user?.idUser ?? user?.id ?? user?.user?.idUser;

  useEffect(() => {
    if (!idUser) return;
    api("/notifications/user/" + idUser)
      .then((donnees) => setNotifications(donnees))
      .catch((e) => setMessage(e.message));
  }, [idUser]);

  async function marquerLue(notification) {
    try {
      if (!notification.lue) {
        await api("/notifications/" + notification.idNotification + "/lue", "PATCH");

        setNotifications((anciens) =>
          anciens.map((n) =>
            n.idNotification === notification.idNotification
              ? { ...n, lue: true }
              : n
          )
        );
      }

      // Ouvrir directement la conversation de l'expéditeur
      if (
        notification.type === "NOUVEAU_MESSAGE" &&
        notification.senderId
      ) {
        navigate("/messagerie", {
          state: { senderId: notification.senderId },
        });
      }
    } catch (e) {
      setMessage(e.message);
    }
  }

  async function toutLire() {
    try {
      await api("/notifications/user/" + idUser + "/tout-lire", "PATCH");
      setNotifications(notifications.map((n) => ({ ...n, lue: true })));
    } catch (e) {
      setMessage(e.message);
    }
  }

  if (!user) {
    return <p className="page vide">Connectez-vous pour voir vos notifications.</p>;
  }

  const nonLues = notifications.filter((n) => !n.lue).length;

  return (
    <div className="page page-etroite">
      <h1 className="titre-page">
        Mes <span>notifications</span>
      </h1>

      {message && <p className="erreur">{message}</p>}

      <div className="carte">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>
            Notifications
            {nonLues > 0 && ` (${nonLues} non lue${nonLues > 1 ? "s" : ""})`}
          </h2>
          {nonLues > 0 && (
            <button className="btn btn-petit" onClick={toutLire}>
              Tout marquer comme lu
            </button>
          )}
        </div>

        {notifications.length === 0 && <p className="vide">Aucune notification.</p>}

        {notifications.map((n) => (
          <div
            key={n.idNotification}
            className="ligne"
            onClick={() => marquerLue(n)}
            style={{
              cursor:
                n.type === "NOUVEAU_MESSAGE" || !n.lue
                  ? "pointer"
                  : "default",
              background: n.lue ? "transparent" : "#efeafd",
              fontWeight: n.lue ? "normal" : "600",
            }}
          >
            <div>
              <div>{n.message}</div>
              <small>{new Date(n.dateCreation).toLocaleString("fr-FR")}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Notifications;
