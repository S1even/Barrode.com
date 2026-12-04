/** Photo affichée quand un utilisateur n'en a pas (fichier de public/). */
export const DEFAULT_AVATAR = "/uploads/profil/random-user.png";

/** Photo de profil d'un utilisateur, ou l'image par défaut. */
export const avatarOf = (user) => user?.pictureUrl || DEFAULT_AVATAR;

/** Date lisible en français, ex. « lundi 1 déc. 2025, 14:05:12 ». */
export const dateParser = (date) => {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return new Date(date).toLocaleDateString("fr-FR", options);
};

/** Distance lisible : 850 → « 850 m », 12 345 → « 12,3 km ». */
export const formatDistance = (meters) => {
  if (!meters) return "";
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} km`;
};

/**
 * Rend un élément non-bouton (icône) utilisable au clavier comme un bouton :
 * <div {...clickable(onLike)} aria-label="Aimer">...</div>
 */
export const clickable = (handler) => ({
  role: "button",
  tabIndex: 0,
  onClick: handler,
  onKeyDown: (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handler(event);
    }
  },
});
