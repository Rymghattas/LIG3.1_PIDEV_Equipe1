import { api } from "../../api";

export function erreurImage(fichier) {
  if (!["image/jpeg", "image/png"].includes(fichier.type)) {
    return "Choisissez une image JPG ou PNG.";
  }
  if (fichier.size > 5 * 1024 * 1024) {
    return "L'image ne doit pas dépasser 5 Mo.";
  }
  return "";
}

export async function televerserImage(type, id, fichier, methode = "POST") {
  const validation = erreurImage(fichier);
  if (validation) throw new Error(validation);

  const image = await createImageBitmap(fichier);
  let petiteImage;
  try {
    const ratio = Math.min(1, 800 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * ratio);
    canvas.height = Math.round(image.height * ratio);
    const contexte = canvas.getContext("2d");
    if (!contexte) throw new Error("Impossible de préparer cette image.");
    contexte.drawImage(image, 0, 0, canvas.width, canvas.height);
    petiteImage = await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Impossible de préparer cette image."));
      }, "image/png");
    });
  } finally {
    image.close();
  }

  const donnees = new FormData();
  donnees.append("image", petiteImage, "photo.png");
  await api(`/images/${type}/${id}`, methode, donnees);
}
