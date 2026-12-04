/**
 * Transforme une erreur d'axios en message lisible pour l'utilisateur.
 *
 * L'API répond toujours au format { message, details? } :
 *   - message : phrase en français, prête à être affichée ;
 *   - details : erreurs par champ de formulaire, ex. [{ field: "pseudo", message: "..." }].
 */
export function getErrorMessage(error, fallback = "Une erreur est survenue, réessayez.") {
  if (!error?.response) return "Impossible de joindre le serveur. Vérifiez votre connexion.";
  return error.response.data?.message || fallback;
}

/** Erreurs par champ : { pseudo: "Le pseudo doit...", email: "Email invalide" }. */
export function getFieldErrors(error) {
  const details = error?.response?.data?.details || [];
  return Object.fromEntries(details.map((detail) => [detail.field, detail.message]));
}
