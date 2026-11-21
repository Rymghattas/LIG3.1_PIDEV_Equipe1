
import React from "react";

function StatusBadge({ status }) {
  const styles = {
    EN_ATTENTE: {
      backgroundColor: "#fff3cd",
      color: "#856404",
      label: "En attente",
    },
    ACCEPTEE: {
      backgroundColor: "#d4edda",
      color: "#155724",
      label: "Acceptée",
    },
    REFUSEE: {
      backgroundColor: "#f8d7da",
      color: "#721c24",
      label: "Refusée",
    },
  };

  const current = styles[status] || {
    backgroundColor: "#e2e3e5",
    color: "#383d41",
    label: status,
  };

  return (
    <span
      style={{
        backgroundColor: current.backgroundColor,
        color: current.color,
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "13px",
        fontWeight: "bold",
      }}
    >
      {current.label}
    </span>
  );
}

export default StatusBadge;
