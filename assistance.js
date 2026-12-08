// Fourni pour l'atelier. Ce fichier traduit les classes du DOM en
// libellés accessibles, compteur et autorisation de décoller.
// Les actions des commandes sont à programmer dans cockpit.js.
(() => {
  const contact = document.querySelector("#contact");
  const scene = document.querySelector("#scene");
  const fusee = document.querySelector("#fusee");
  const cockpit = document.querySelector(".cockpit");
  const commandes = document.querySelectorAll(".commande");
  const decollage = document.querySelector("#decollage");
  const actionsGroupes = document.querySelectorAll(".action-groupe");
  const message = document.querySelector("#message");
  const detail = document.querySelector("#detail-depart");
  const etatVol = document.querySelector("#etat-vol");
  const position = document.querySelector("#position-fusee");
  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)");
  let volTermine = false;
  let etaitEnVol = false;

  function actualiser() {
    const alimente = contact.classList.contains("allume");
    const enVol = scene.classList.contains("en-vol");
    const nombreActifs = document.querySelectorAll(".commande.allume").length;
    const pret = alimente && nombreActifs === commandes.length;

    if (!enVol) volTermine = false;
    if (enVol && !etaitEnVol && mouvementReduit.matches) volTermine = true;
    etaitEnVol = enVol;

    contact.setAttribute("aria-pressed", String(alimente));
    document.querySelector("#statut-contact").textContent = alimente ? "Alimentation établie" : "Alimentation coupée";
    commandes.forEach((commande) => {
      const active = commande.classList.contains("allume");
      commande.setAttribute("aria-pressed", String(active));
      commande.querySelector(".etat").textContent = active ? "Actif" : "Inactif";
      commande.disabled = enVol;
    });
    actionsGroupes.forEach((bouton) => { bouton.disabled = enVol; });
    contact.disabled = enVol;
    decollage.disabled = !pret || enVol;
    document.querySelector("#compteur").textContent = nombreActifs + " / 6";
    document.querySelector("#verification").value = nombreActifs;
    cockpit.classList.toggle("en-cours", enVol);
    decollage.textContent = enVol ? "Fusée lancée" : "Décollage";

    if (enVol) {
      message.textContent = volTermine ? "Décollage confirmé. Mission accomplie !" : "Décollage en cours…";
      detail.textContent = "Réinitialise le cockpit pour préparer un nouveau départ.";
      etatVol.textContent = volTermine ? "EN VOL" : "DÉCOLLAGE";
      position.textContent = volTermine ? "Plateforme libérée" : "La fusée s’élève";
      fusee.setAttribute("aria-label", "Fusée en vol");
      return;
    }

    etatVol.textContent = "AU SOL";
    position.textContent = "Fusée au repos";
    fusee.setAttribute("aria-label", "Fusée sur sa plateforme");
    if (pret) {
      message.textContent = "Tous les systèmes sont actifs. Prêt au départ.";
      detail.textContent = "La commande de décollage est disponible.";
    } else {
      const manquants = commandes.length - nombreActifs;
      message.textContent = !alimente
        ? (manquants === 0 ? "Les systèmes sont actifs. Mets le contact." : "Contact et " + manquants + " système" + (manquants > 1 ? "s" : "") + " à activer.")
        : manquants + " système" + (manquants > 1 ? "s" : "") + " à activer avant le départ.";
      detail.textContent = "Tu peux activer chaque système ou un groupe entier.";
    }
  }

  // La remontée du clic permet de lire les classes après l'action de l'élève.
  document.addEventListener("click", actualiser);
  fusee.addEventListener("animationend", (event) => {
    if (event.animationName !== "ascension" || !scene.classList.contains("en-vol")) return;
    volTermine = true;
    actualiser();
  });
  mouvementReduit.addEventListener("change", () => {
    if (scene.classList.contains("en-vol") && mouvementReduit.matches) volTermine = true;
    actualiser();
  });
  actualiser();
})();
