import { allApplications, applications, navigationIcons } from "./apps.js";
import {
  formatFavoriteCount,
  getInitialFavorites,
  renderApplicationLibrary,
  renderHomeApplications,
  renderLibrarySummary,
} from "./components.js";
import { renderSettingsNavigation, renderSettingsPanel } from "./settings.js";

const state = {
  page: "home",
  activeCategory: "network",
  libraryFilter: "all",
  favorites: getInitialFavorites(),
  wifiEnabled: true,
  bluetoothEnabled: false,
  offlineDemo: false,
  resolution: "1280 × 720",
  refreshRate: "60 Hz",
  displayScale: "100%",
  overscan: 0,
  brightness: 72,
  animationsEnabled: true,
  audioOutput: "HDMI",
  volume: 38,
  muted: false,
  theme: "escuro",
  accent: "lavanda",
  wallpaper: "horizonte",
  language: "pt-BR",
  clockFormat: "24h",
  animatedPreviews: false,
  autoTime: true,
  timeZone: "America/Sao_Paulo",
};

const screens = new Map([...document.querySelectorAll("[data-screen]")].map((screen) => [screen.dataset.screen, screen]));
const dialog = document.querySelector("#system-dialog");
const dialogContent = document.querySelector("#dialog-content");
const launchOverlay = document.querySelector("#launch-overlay");
const toastRegion = document.querySelector("#toast-region");
let toastTimer;
let launchTimer;
let demoTimer;
let clockTimer;
let bootTimer;
let dialogReturnFocus;
let preferredDialogFocus = null;
let lastAppButton = null;
let currentAppId = "";

function setPage(page) {
  if (!screens.has(page)) return;
  state.page = page;
  for (const [name, screen] of screens) screen.hidden = name !== page;
  for (const button of document.querySelectorAll(".top-nav [data-page]")) {
    if (button.dataset.page === page) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  if (page === "settings") renderSettings();
  if (page === "apps") renderLibrary();
  updateClock();
}

function renderSettings() {
  const detail = document.querySelector("#settings-detail");
  document.querySelector("#settings-navigation").innerHTML = renderSettingsNavigation(state.activeCategory);
  detail.innerHTML = renderSettingsPanel(state.activeCategory, state);
  detail.scrollTop = 0;
}

function renderLibrary(focusId = "") {
  const grid = document.querySelector("#library-app-grid");
  grid.innerHTML = renderApplicationLibrary(state.favorites, state.libraryFilter);
  document.querySelector("#library-summary").textContent = renderLibrarySummary(state.libraryFilter, state.favorites);
  document.querySelector("#favorite-count").textContent = formatFavoriteCount(state.favorites);
  for (const button of document.querySelectorAll("[data-filter]")) {
    const selected = button.dataset.filter === state.libraryFilter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
  if (focusId) requestAnimationFrame(() => grid.querySelector(`[data-favorite-toggle="${focusId}"]`)?.focus());
}

function renderHome() {
  document.querySelector("#home-app-grid").innerHTML = renderHomeApplications(state.favorites);
}

function updateAccent() {
  const colors = state.accent === "azul"
    ? { accent: "#91c0df", strong: "#cceaff", wash: "rgba(104, 157, 193, .14)" }
    : { accent: "#a8baff", strong: "#ced8ff", wash: "rgba(147, 169, 255, .13)" };
  const root = document.documentElement;
  root.style.setProperty("--color-accent", colors.accent);
  root.style.setProperty("--color-accent-strong", colors.strong);
  root.style.setProperty("--color-accent-wash", colors.wash);
  root.dataset.theme = state.theme;
  root.dataset.wallpaper = state.wallpaper;
}

function applyAnimationPreference() {
  const duration = state.animationsEnabled ? "200ms" : "0ms";
  document.documentElement.style.setProperty("--motion-fast", state.animationsEnabled ? "140ms" : "0ms");
  document.documentElement.style.setProperty("--motion-standard", duration);
  document.documentElement.style.setProperty("--motion-emphasis", state.animationsEnabled ? "230ms" : "0ms");
}

function updateHeaderStatus() {
  const label = document.querySelector("#connection-label");
  const button = document.querySelector('[data-action="open-network"]');
  label.textContent = state.offlineDemo ? "Sem internet · simulação" : "Rede não verificada";
  button.title = state.offlineDemo ? "Modo offline demonstrativo" : "Conexão não verificada";
  button.setAttribute("aria-label", state.offlineDemo
    ? "Abrir configurações de rede; modo offline demonstrativo ativo"
    : "Abrir configurações de rede; conexão não verificada");
  const bluetoothButton = document.querySelector('[data-action="open-bluetooth"]');
  const bluetoothLabel = bluetoothButton.querySelector("span");
  bluetoothLabel.textContent = state.bluetoothEnabled ? "Bluetooth · simulação" : "Bluetooth";
  bluetoothButton.title = state.bluetoothEnabled ? "Bluetooth ativado na demonstração" : "Bluetooth: demonstração";
  bluetoothButton.setAttribute("aria-label", state.bluetoothEnabled
    ? "Abrir configurações de Bluetooth; ativado na demonstração"
    : "Abrir configurações de Bluetooth demonstrativas");
}

function formatDateTime(now = new Date()) {
  const hourCycle = state.clockFormat === "24h" ? "h23" : "h12";
  const time = new Intl.DateTimeFormat("pt-BR", {
    timeZone: state.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle,
  }).format(now);
  const date = new Intl.DateTimeFormat("pt-BR", {
    timeZone: state.timeZone,
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(now).replaceAll(".", "");
  const hour = Number(new Intl.DateTimeFormat("pt-BR", {
    timeZone: state.timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now));
  const greeting = hour >= 5 && hour < 12 ? "Bom dia."
    : hour >= 12 && hour < 18 ? "Boa tarde."
      : "Boa noite.";
  return { time, date, greeting };
}

function updateClock() {
  window.clearTimeout(clockTimer);
  const now = new Date();
  const { time, date, greeting } = formatDateTime(now);
  const clock = document.querySelector("#clock");
  clock.textContent = time;
  clock.dateTime = now.toISOString();
  document.querySelector("#calendar-date").textContent = date;
  document.querySelector("#greeting").textContent = greeting;
  const nextMinute = 60_000 - now.getSeconds() * 1_000 - now.getMilliseconds();
  clockTimer = window.setTimeout(() => {
    if (document.visibilityState === "visible") updateClock();
  }, nextMinute);
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") updateClock();
});

function showToast(message) {
  window.clearTimeout(toastTimer);
  toastRegion.textContent = message;
  toastRegion.hidden = false;
  toastTimer = window.setTimeout(() => { toastRegion.hidden = true; }, 3000);
}

function openDialog({ eyebrow = "NEXUS TV OS", title, body, actions = "" }) {
  const previousReturnFocus = dialog.open && dialogReturnFocus?.isConnected ? dialogReturnFocus : null;
  if (dialog.open) dialog.close();
  window.clearTimeout(demoTimer);
  dialogReturnFocus = preferredDialogFocus?.isConnected
    ? preferredDialogFocus
    : previousReturnFocus ?? document.activeElement;
  preferredDialogFocus = null;
  dialogContent.innerHTML = `<p class="dialog-eyebrow">${eyebrow}</p><h2 class="dialog-title" id="dialog-title">${title}</h2><div class="dialog-body">${body}</div><div class="dialog-actions">${actions}</div>`;
  dialog.showModal();
  dialog.querySelector("button")?.focus();
}

function closeDialog() {
  if (!dialog.open) return;
  window.clearTimeout(demoTimer);
  dialog.close();
}

dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDialog();
});
dialog.addEventListener("close", () => {
  window.clearTimeout(demoTimer);
  if (dialogReturnFocus?.isConnected) dialogReturnFocus.focus();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});

function standardDialogAction(label, action, variant = "secondary") {
  return `<button class="button button--${variant}" type="button" data-dialog-action="${action}">${label}</button>`;
}

function openIntegrationNote(app, trigger) {
  preferredDialogFocus = trigger?.matches("[data-open-app]") ? trigger : lastAppButton;
  if (app.id === "local-media") {
    openDialog({
      eyebrow: "MÍDIA LOCAL",
      title: "Reprodutor em desenvolvimento",
      body: `<p>${app.description}</p><div class="dialog-integration-note"><span class="note-icon" aria-hidden="true">i</span><span>Uma integração nativa deve abrir somente mídias locais escolhidas pela pessoa usuária. Nenhum arquivo é lido ou enviado por este protótipo.</span></div>`,
      actions: standardDialogAction("Voltar à biblioteca", "close", "primary"),
    });
    return;
  }
  openDialog({
    eyebrow: "APLICATIVO AINDA NÃO INTEGRADO",
    title: `${app.name} está no planejamento`,
    body: `<p>${app.description} A disponibilidade e o suporte precisam ser validados antes de adicionar este serviço.</p><div class="dialog-integration-note"><span class="note-icon" aria-hidden="true">i</span><span>Nenhum site externo será aberto. A biblioteca separa com clareza os atalhos existentes do que ainda não está disponível.</span></div>`,
    actions: standardDialogAction("Entendi", "close", "primary"),
  });
}

function openOfflineNotice(app, trigger) {
  preferredDialogFocus = trigger?.matches("[data-open-app]") ? trigger : lastAppButton;
  openDialog({
    eyebrow: "MODO OFFLINE · DEMONSTRAÇÃO",
    title: "Sem conexão com a internet",
    body: `<p>O atalho de ${app.name} não pode funcionar sem internet. Esse estado está sendo simulado e não foi feita uma tentativa de conexão.</p><div class="dialog-integration-note"><span class="note-icon" aria-hidden="true">i</span><span>A tela inicial, os favoritos, as configurações, a biblioteca e o menu de energia permanecem disponíveis offline.</span></div>`,
    actions: `${standardDialogAction("Configurações de rede", "settings-network", "primary")}${standardDialogAction("Voltar à NEXUS", "close")}`,
  });
}

function showApplicationOpening(app, trigger) {
  currentAppId = app.id;
  if (trigger?.matches("[data-open-app]")) lastAppButton = trigger;
  if (app.id === "settings") {
    setPage("settings");
    return;
  }
  if (!app.integrated || app.id === "local-media") {
    openIntegrationNote(app, trigger);
    return;
  }
  if (state.offlineDemo) {
    openOfflineNotice(app, trigger);
    return;
  }
  document.querySelector("#launch-title").textContent = `Abrindo ${app.name}…`;
  launchOverlay.hidden = false;
  launchOverlay.setAttribute("aria-hidden", "false");
  window.clearTimeout(launchTimer);
  launchTimer = window.setTimeout(() => {
    launchOverlay.hidden = true;
    launchOverlay.setAttribute("aria-hidden", "true");
    openDialog({
      eyebrow: "ABERTURA SIMULADA",
      title: `${app.name} pronto para a integração nativa`,
      body: `<p>Este protótipo não iniciou o Firefox ESR nem abriu um serviço externo. No launcher atual, ${app.name} é encaminhado ao Firefox em modo quiosque, mantendo o launcher por trás.</p><div class="dialog-integration-note"><span class="note-icon" aria-hidden="true">i</span><span>Os atalhos existentes e as sessões do Firefox são preservados; serviços futuros exigem validação e integração no launcher Linux.</span></div>`,
      actions: `${standardDialogAction("Simular falha", "simulate-launch-failure")}${standardDialogAction("Voltar à NEXUS", "close", "primary")}`,
    });
  }, 720);
}

function openLaunchFailure(app) {
  openDialog({
    eyebrow: "NÃO FOI POSSÍVEL INICIAR",
    title: `Confira a integração de ${app.name}`,
    body: `<p>Esta falha é apenas demonstrativa. No dispositivo, o launcher nativo deve validar a disponibilidade do Firefox ESR e informar a causa sem exibir o desktop ou perder a sessão.</p>`,
    actions: `${standardDialogAction("Tentar novamente", `retry-app:${app.id}`, "primary")}${standardDialogAction("Voltar à tela inicial", "home")}`,
  });
}

function openNetworkScan() {
  openDialog({
    eyebrow: "BUSCA DEMONSTRATIVA",
    title: "Redes Wi-Fi próximas",
    body: `<p>Os nomes abaixo são exemplos de interface. Nenhum adaptador foi consultado.</p><div class="network-list"><button class="network-option" type="button" aria-label="Selecionar rede de demonstração de 2,4 GHz" data-dialog-action="connect-demo-network"><span>Rede de demonstração 2,4 GHz</span><small>Exemplo</small></button><button class="network-option" type="button" aria-label="Selecionar rede de demonstração de 5 GHz" data-dialog-action="connect-demo-network"><span>Rede de demonstração 5 GHz</span><small>Exemplo</small></button></div>`,
    actions: standardDialogAction("Cancelar", "close"),
  });
}

function openBluetoothScan() {
  openDialog({
    eyebrow: "BUSCA DEMONSTRATIVA",
    title: "Dispositivos próximos",
    body: `<p>Periféricos de exemplo; o protótipo não ativa o rádio Bluetooth nem inicia pareamento.</p><div class="network-list"><button class="network-option" type="button" aria-label="Parear teclado de exemplo" data-dialog-action="pair-demo-device"><span>Teclado de sala</span><small>Teclado</small></button><button class="network-option" type="button" aria-label="Parear mouse de exemplo" data-dialog-action="pair-demo-device"><span>Mouse sem fio</span><small>Mouse</small></button><button class="network-option" type="button" aria-label="Parear fones de exemplo" data-dialog-action="pair-demo-device"><span>Fones da TV</span><small>Áudio</small></button></div>`,
    actions: standardDialogAction("Cancelar", "close"),
  });
}

function openPowerMenu() {
  const item = (label, detail, action) => `<button class="network-option" type="button" aria-label="${label}. ${detail}" data-dialog-action="${action}"><span class="network-option-copy"><span>${label}</span><small>${detail}</small></span>${navigationIcons.arrow}</button>`;
  openDialog({
    eyebrow: "ENERGIA E RECUPERAÇÃO",
    title: "O que você quer fazer?",
    body: `<p>Controles de energia demonstrativos. Nenhum comando do sistema será executado.</p><div class="network-list">${item("Desligar", "Ação nativa não conectada", "power-shutdown")}${item("Reiniciar dispositivo", "Ação nativa não conectada", "power-restart")}${item("Suspender", "Suporte do hardware não verificado", "power-sleep")}${item("Reiniciar NEXUS TV", "Recarregar a interface demonstrativa", "restart-ui")}${item("Voltar ao início", "Fechar o menu de energia", "return-home")}${item("Manutenção e recuperação", "Manter XFCE disponível", "maintenance")}</div>`,
    actions: standardDialogAction("Cancelar", "close"),
  });
}

function openMaintenanceMenu() {
  const item = (label, detail, action) => `<button class="network-option" type="button" aria-label="${label}. ${detail}" data-dialog-action="${action}"><span class="network-option-copy"><span>${label}</span><small>${detail}</small></span>${navigationIcons.arrow}</button>`;
  openDialog({
    eyebrow: "RECUPERAÇÃO DO SISTEMA",
    title: "Modo de manutenção",
    body: `<p>O acesso à sessão XFCE deve permanecer disponível até a validação da sessão dedicada de TV. Esta tela descreve o fluxo; não inicia terminais nem altera a sessão.</p><div class="network-list">${item("Manter XFCE para recuperação", "Disponibilidade preservada no projeto", "maintenance-info")}${item("Reiniciar NEXUS TV", "Apenas reinicia a demonstração visual", "restart-ui")}</div>`,
    actions: standardDialogAction("Voltar", "close"),
  });
}

function openPowerConfirmation(action) {
  const config = {
    "power-shutdown": ["Desligar dispositivo", "Para executar esta ação, o launcher Linux precisa chamar o adaptador de energia após a confirmação. O protótipo não envia comandos ao sistema."],
    "power-restart": ["Reiniciar dispositivo", "Reinicialização requer um adaptador nativo e confirmação explícita. Nenhum comando será executado neste protótipo."],
    "power-sleep": ["Suspensão não verificada", "O suporte à suspensão depende do hardware e da sessão Linux. Esta demonstração não suspenderá o computador."],
    "maintenance-info": ["Recuperação disponível no Debian", "A sessão XFCE continua preservada como ambiente de recuperação. Integração ou troca de sessão não é acionada pelo protótipo."],
  };
  const [title, message] = config[action];
  openDialog({
    eyebrow: "AÇÃO NATIVA NÃO EXECUTADA",
    title,
    body: `<p>${message}</p><div class="dialog-integration-note"><span class="note-icon" aria-hidden="true">i</span><span>A interface web não tem permissão para executar comandos de sistema. A implementação final deve usar somente um adaptador local controlado.</span></div>`,
    actions: standardDialogAction("Entendi", "close", "primary"),
  });
}

function openUpdateDemonstration() {
  openDialog({
    eyebrow: "DEMONSTRAÇÃO VISUAL · SEM ARQUIVOS",
    title: "Fluxo de atualização",
    body: `<p>Passos visuais inspirados no atualizador existente. Nenhum download, assinatura, instalação ou rollback será executado.</p><div class="demo-progress" role="progressbar" aria-label="Progresso demonstrativo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span style="width:0%"></span></div><p class="demo-progress-caption"><span data-update-label>Aguardando demonstração</span><span data-update-percent>0%</span></p><ol class="demo-step-list"><li class="demo-step" data-update-step="0"><span>1</span>Consultar manifesto</li><li class="demo-step" data-update-step="1"><span>2</span>Baixar e conferir SHA-256</li><li class="demo-step" data-update-step="2"><span>3</span>Validar assinatura RSA</li><li class="demo-step" data-update-step="3"><span>4</span>Substituir launcher e manter backup</li></ol><div class="dialog-integration-note"><span class="note-icon" aria-hidden="true">i</span><span>Na implementação real, a verificação e a troca atômica continuam a cargo de <strong>updater.py</strong>.</span></div>`,
    actions: `${standardDialogAction("Executar demonstração", "run-update-demo", "primary")}${standardDialogAction("Fechar", "close")}`,
  });
}

function runUpdateDemonstration() {
  const steps = ["Consultando manifesto (simulado)…", "Baixando pacote (simulado)…", "Verificando assinatura (simulado)…", "Instalação simulada concluída."];
  const progress = dialog.querySelector('[role="progressbar"]');
  const fill = progress?.querySelector("span");
  const label = dialog.querySelector("[data-update-label]");
  const percent = dialog.querySelector("[data-update-percent]");
  const actionButton = dialog.querySelector('[data-dialog-action="run-update-demo"]');
  if (actionButton) {
    actionButton.disabled = true;
    actionButton.textContent = "Demonstração em andamento";
  }
  if (progress && fill && label && percent) {
    progress.setAttribute("aria-valuenow", "0");
    fill.style.width = "0%";
    label.textContent = "Aguardando demonstração";
    percent.textContent = "0%";
    dialog.querySelectorAll("[data-update-step]").forEach((step) => step.classList.remove("is-current", "is-complete"));
  }

  let index = 0;
  const advance = () => {
    if (!dialog.open || !progress || !fill || !label || !percent) return;
    const value = Math.min((index + 1) * 25, 100);
    progress.setAttribute("aria-valuenow", String(value));
    fill.style.width = `${value}%`;
    percent.textContent = `${value}%`;
    label.textContent = steps[index];
    const currentStep = dialog.querySelector(`[data-update-step="${index}"]`);
    currentStep?.classList.add("is-current");
    if (index > 0) dialog.querySelector(`[data-update-step="${index - 1}"]`)?.classList.replace("is-current", "is-complete");
    if (index === steps.length - 1) {
      currentStep?.classList.replace("is-current", "is-complete");
      document.querySelector("#update-status").textContent = "Demonstração concluída; nenhum arquivo foi alterado.";
      if (actionButton) {
        actionButton.disabled = false;
        actionButton.textContent = "Executar novamente";
      }
      return;
    }
    index += 1;
    demoTimer = window.setTimeout(advance, 620);
  };
  advance();
}

function handleSettingSwitch(button) {
  const key = button.dataset.switch;
  if (!(key in state)) return;
  state[key] = !state[key];
  if (key === "animationsEnabled") applyAnimationPreference();
  if (key === "bluetoothEnabled") updateHeaderStatus();
  renderSettings();
  requestAnimationFrame(() => document.querySelector(`[data-switch="${key}"]`)?.focus());
}

function handleAction(action) {
  switch (action) {
    case "open-network":
      state.activeCategory = "network";
      setPage("settings");
      break;
    case "open-bluetooth":
      state.activeCategory = "bluetooth";
      setPage("settings");
      break;
    case "power-menu":
      openPowerMenu();
      break;
    case "scan-networks":
      if (state.wifiEnabled) openNetworkScan();
      else setFeedback("network", "Ative o Wi-Fi demonstrativo antes de exibir redes de exemplo.", "warning");
      break;
    case "scan-bluetooth":
      openBluetoothScan();
      break;
    case "test-internet":
      setFeedback("internet", "Teste não executado: o protótipo não acessa a rede.", "warning");
      break;
    case "toggle-offline":
      state.offlineDemo = !state.offlineDemo;
      updateHeaderStatus();
      renderSettings();
      setFeedback("internet", state.offlineDemo ? "Modo offline demonstrativo ativo." : "Demonstração offline encerrada.", "success");
      break;
    case "test-audio":
      setFeedback("audio", "Teste não executado: nenhuma saída de áudio foi acessada.", "warning");
      break;
    case "sync-time":
      setFeedback("time", "Sincronização não consultada; nenhum servidor NTP foi acessado.", "warning");
      break;
    case "set-time":
      setFeedback("manual-time", "Horário exibido somente nesta tela; o relógio do Debian não foi alterado.", "warning");
      break;
    case "maintenance-menu":
      openMaintenanceMenu();
      break;
    case "check-updates":
      setFeedback("update-status", "Consulta não executada. O canal assinado é verificado pelo launcher Python.", "warning");
      break;
    case "simulate-update":
      openUpdateDemonstration();
      break;
    case "rollback":
      openDialog({
        eyebrow: "RESTAURAÇÃO NÃO EXECUTADA",
        title: "Rollback do launcher",
        body: "<p>A restauração real usa o backup local e a verificação existente em <strong>updater.py</strong>. Este protótipo não lê, altera nem restaura arquivos.</p>",
        actions: standardDialogAction("Entendi", "close", "primary"),
      });
      break;
  }
}

function setFeedback(key, message, tone = "") {
  const target = document.querySelector(`[data-feedback="${key}"], #${key}`);
  if (!target) return;
  target.textContent = message;
  if (tone) target.dataset.tone = tone;
}

function runDialogAction(action, button) {
  if (action === "close") {
    closeDialog();
    return;
  }
  if (action === "settings-network") {
    closeDialog();
    state.activeCategory = "network";
    setPage("settings");
    return;
  }
  if (action.startsWith("retry-app:")) {
    const app = applications.find((item) => item.id === action.slice("retry-app:".length));
    closeDialog();
    if (app) showApplicationOpening(app, button);
    return;
  }
  if (action === "simulate-launch-failure") {
    const app = applications.find((item) => item.id === currentAppId) ?? applications[0];
    openLaunchFailure(app);
    return;
  }
  if (action === "run-update-demo") {
    runUpdateDemonstration();
    return;
  }
  if (action === "connect-demo-network") {
    closeDialog();
    showToast("Rede de exemplo selecionada; nenhuma conexão foi feita.");
    return;
  }
  if (action === "pair-demo-device") {
    closeDialog();
    showToast("Dispositivo de exemplo; nenhum pareamento foi feito.");
    return;
  }
  if (["power-shutdown", "power-restart", "power-sleep", "maintenance-info"].includes(action)) {
    openPowerConfirmation(action);
    return;
  }
  if (action === "maintenance") {
    openMaintenanceMenu();
    return;
  }
  if (action === "return-home") {
    closeDialog();
    setPage("home");
    return;
  }
  if (action === "restart-ui") {
    closeDialog();
    window.clearTimeout(launchTimer);
    launchOverlay.hidden = true;
    launchOverlay.setAttribute("aria-hidden", "true");
    setPage("home");
    startBootSequence();
    showToast("Interface NEXUS reiniciada apenas nesta demonstração.");
  }
}

function moveGridFocus(event) {
  const active = document.activeElement;
  const grid = active.closest(".app-grid");
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!grid || !direction) return false;
  const [dx, dy] = direction;
  const controls = [...grid.querySelectorAll("[data-open-app], [data-favorite-toggle]")];
  const currentRect = active.getBoundingClientRect();
  const center = { x: currentRect.left + currentRect.width / 2, y: currentRect.top + currentRect.height / 2 };
  let candidates = controls.filter((control) => control !== active).map((control) => {
    const rect = control.getBoundingClientRect();
    const point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const primary = (point.x - center.x) * dx + (point.y - center.y) * dy;
    const cross = Math.abs((point.x - center.x) * dy - (point.y - center.y) * dx);
    return { control, primary, score: primary + cross * 1.8 };
  }).filter((candidate) => candidate.primary > 0).sort((a, b) => a.score - b.score);
  if (candidates.length === 0) {
    candidates = controls.filter((control) => control !== active).map((control) => {
      const rect = control.getBoundingClientRect();
      const point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      const opposite = (point.x - center.x) * dx + (point.y - center.y) * dy;
      const cross = Math.abs((point.x - center.x) * dy - (point.y - center.y) * dx);
      return { control, primary: opposite, score: Math.abs(opposite) + cross * 1.8 };
    }).sort((a, b) => a.score - b.score);
  }
  candidates[0]?.control.focus();
  event.preventDefault();
  return true;
}

function handleKeyboard(event) {
  if (event.isComposing || event.keyCode === 229) return;
  if (dialog.open) return;
  if (event.key === "Escape") {
    const bootSplash = document.querySelector("#boot-splash");
    if (!bootSplash.hidden) {
      window.clearTimeout(bootTimer);
      bootSplash.hidden = true;
      bootSplash.setAttribute("aria-hidden", "true");
    } else if (!launchOverlay.hidden) {
      window.clearTimeout(launchTimer);
      launchOverlay.hidden = true;
      launchOverlay.setAttribute("aria-hidden", "true");
      showToast("Abertura demonstrativa cancelada.");
    } else if (state.page !== "home") {
      setPage("home");
    }
    return;
  }

  if (moveGridFocus(event)) return;
  const active = document.activeElement;
  if (active.matches("input, select, textarea")) return;

  const settingsNavigation = active.closest(".settings-navigation");
  if (settingsNavigation && ["ArrowUp", "ArrowDown"].includes(event.key)) {
    const buttons = [...settingsNavigation.querySelectorAll("[data-setting-category]")];
    const index = buttons.indexOf(active);
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const next = buttons[(index + delta + buttons.length) % buttons.length];
    next?.focus();
    next?.click();
    event.preventDefault();
    return;
  }

  const topNavigation = active.closest(".top-nav");
  if (topNavigation && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
    const buttons = [...topNavigation.querySelectorAll("[data-page]")];
    const index = buttons.indexOf(active);
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = buttons[(index + delta + buttons.length) % buttons.length];
    next?.focus();
    next?.click();
    event.preventDefault();
  }
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const pageButton = target.closest("[data-page]");
  if (pageButton) {
    setPage(pageButton.dataset.page);
    return;
  }

  const favoriteButton = target.closest("[data-favorite-toggle]");
  if (favoriteButton) {
    const appId = favoriteButton.dataset.favoriteToggle;
    if (state.favorites.has(appId)) state.favorites.delete(appId);
    else state.favorites.add(appId);
    renderHome();
    renderLibrary(appId);
    showToast(state.favorites.has(appId) ? "Adicionado aos favoritos desta sessão." : "Removido dos favoritos desta sessão.");
    return;
  }

  const categoryButton = target.closest("[data-setting-category]");
  if (categoryButton) {
    state.activeCategory = categoryButton.dataset.settingCategory;
    renderSettings();
    document.querySelector(`[data-setting-category="${state.activeCategory}"]`)?.focus();
    document.querySelector("#settings-detail").scrollTop = 0;
    return;
  }

  const filterButton = target.closest("[data-filter]");
  if (filterButton) {
    state.libraryFilter = filterButton.dataset.filter;
    renderLibrary();
    return;
  }

  const switchButton = target.closest("[data-switch]");
  if (switchButton) {
    handleSettingSwitch(switchButton);
    return;
  }

  const appButton = target.closest("[data-open-app]");
  if (appButton) {
    const app = allApplications.find((item) => item.id === appButton.dataset.openApp);
    if (app) showApplicationOpening(app, appButton);
    return;
  }

  const dialogButton = target.closest("[data-dialog-action]");
  if (dialogButton) {
    runDialogAction(dialogButton.dataset.dialogAction, dialogButton);
    return;
  }

  const actionButton = target.closest("[data-action]");
  if (actionButton) handleAction(actionButton.dataset.action);
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement) || !target.matches("[data-pref]")) return;
  const key = target.dataset.pref;
  state[key] = target.value;
  if (["accent", "theme", "wallpaper"].includes(key)) updateAccent();
  if (key === "clockFormat" || key === "timeZone") updateClock();
  showToast(`${target.options[target.selectedIndex].text} selecionado neste protótipo.`);
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.matches("[data-range]")) return;
  const key = target.dataset.range;
  state[key] = Number(target.value);
  const output = document.querySelector(`[data-range-output="${key}"]`);
  if (output) output.value = `${target.value}%`;
  if (key === "volume") document.querySelector('[data-range-output="volume"]')?.setAttribute("aria-label", `Volume ${target.value}%`);
});

document.addEventListener("keydown", handleKeyboard);

function startBootSequence() {
  const splash = document.querySelector("#boot-splash");
  window.clearTimeout(bootTimer);
  splash.hidden = false;
  splash.setAttribute("aria-hidden", "false");
  bootTimer = window.setTimeout(() => {
    splash.hidden = true;
    splash.setAttribute("aria-hidden", "true");
    bootTimer = undefined;
  }, 680);
}

function initialize() {
  renderHome();
  renderLibrary();
  renderSettings();
  updateHeaderStatus();
  updateAccent();
  applyAnimationPreference();
  updateClock();
  startBootSequence();
}

initialize();
