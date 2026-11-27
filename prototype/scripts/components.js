import { allApplications, applicationMark, navigationIcons } from "./apps.js";

const initialFavorites = new Set(["netflix", "youtube", "prime-video", "globoplay"]);

export function getInitialFavorites() {
  return new Set(initialFavorites);
}

export function renderApplicationCard(application, favorites, { library = false } = {}) {
  const isFavorite = favorites.has(application.id);
  const status = application.availability ?? (application.integrated ? "Atalho no launcher atual" : "Em planejamento ou desenvolvimento");
  const dotClass = application.tested
    ? ""
    : application.internal
      ? " app-state-dot--internal"
      : application.integrated
        ? " app-state-dot--configured"
        : " app-state-dot--planned";
  const favoriteButton = library
    ? `<button class="favorite-toggle" type="button" data-favorite-toggle="${application.id}" aria-label="${isFavorite ? "Remover" : "Adicionar"} ${application.name} ${isFavorite ? "dos" : "aos"} favoritos" aria-pressed="${isFavorite}">${navigationIcons.star}</button>`
    : "";
  const subLabel = library
    ? `<span class="app-integrated-label">${application.tested ? "Testado no hardware" : application.internal ? "Preferências do protótipo" : application.integrated ? "Teste no hardware pendente" : "Aguardando integração"}</span>`
    : "";
  const accessibleName = application.id === "settings"
    ? "Abrir configurações"
    : `Abrir ${application.name}. ${status.replace(/[.!?]+$/, "")}.`;

  return `<article class="app-card app-card--${application.id}">
    <button class="app-open" type="button" data-open-app="${application.id}" aria-label="${accessibleName}">
      <span class="app-logo" aria-hidden="true">${applicationMark(application.id)}</span>
      <span class="app-name">${application.name}</span>
      ${subLabel}
      <span class="app-state-dot${dotClass}" aria-hidden="true" title="${status}"></span>
    </button>
    ${favoriteButton}
  </article>`;
}

export function renderHomeApplications(favorites) {
  return allApplications.map((application) => renderApplicationCard(application, favorites)).join("");
}

export function renderApplicationLibrary(favorites, filter = "all") {
  const visibleApps = filter === "favorites"
    ? allApplications.filter((application) => favorites.has(application.id))
    : allApplications;
  return visibleApps.map((application) => renderApplicationCard(application, favorites, { library: true })).join("");
}

export function renderLibrarySummary(filter, favorites) {
  const testedCount = allApplications.filter((application) => application.tested).length;
  const pendingValidationCount = allApplications.filter((application) => application.integrated && !application.tested && !application.internal).length;
  const futureCount = allApplications.filter((application) => !application.integrated).length;
  if (filter === "favorites") {
    return favorites.size === 1 ? "1 aplicativo favorito" : `${favorites.size} aplicativos favoritos`;
  }
  return `${testedCount} serviço testado no hardware · ${pendingValidationCount} configurados no launcher com teste pendente · ${futureCount} aguardam integração`;
}

export function formatFavoriteCount(favorites) {
  return String(favorites.size).padStart(2, "0");
}
