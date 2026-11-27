import { navigationIcons } from "./apps.js";

export const settingsCategories = [
  { id: "network", label: "Rede e internet", icon: "network" },
  { id: "bluetooth", label: "Bluetooth", icon: "bluetooth" },
  { id: "display", label: "Tela", icon: "display" },
  { id: "audio", label: "Áudio", icon: "audio" },
  { id: "personalization", label: "Personalização", icon: "personalization" },
  { id: "datetime", label: "Data e hora", icon: "time" },
  { id: "system", label: "Sistema", icon: "system" },
  { id: "updates", label: "Atualização", icon: "update" },
];

const panels = {
  network: {
    title: "Rede e internet",
    description: "Conectividade para streaming, sincronização da hora e atualização assinada.",
  },
  bluetooth: {
    title: "Bluetooth",
    description: "A interface foi preparada para teclados, mouses, controles e fones sem fio.",
  },
  display: {
    title: "Tela",
    description: "Ajustes pensados para HDMI e para uma leitura confortável à distância.",
  },
  audio: {
    title: "Áudio",
    description: "Controles de saída e volume prontos para integração com os dispositivos do Debian.",
  },
  personalization: {
    title: "Personalização",
    description: "Uma experiência discreta, ajustável e consistente em cada tela.",
  },
  datetime: {
    title: "Data e hora",
    description: "A data correta protege conexões HTTPS, o Widevine e as verificações de atualização.",
  },
  system: {
    title: "Sistema",
    description: "Informações do hardware-alvo e ferramentas de manutenção; nenhuma leitura é feita pelo navegador.",
  },
  updates: {
    title: "Atualização do sistema",
    description: "O launcher mantém seu atualizador assinado. Os controles desta tela são apenas demonstrativos.",
  },
};

function switchControl(label, key, checked, note, disabled = false) {
  return `<div class="setting-row">
    <span class="setting-copy"><span class="setting-label">${label}</span><span class="setting-note">${note}</span></span>
    <button class="switch-control" type="button" role="switch" aria-label="${label}" aria-checked="${checked}" data-switch="${key}"${disabled ? " disabled" : ""}><span class="switch-track"><span class="switch-thumb"></span></span></button>
  </div>`;
}

function selectControl(label, key, value, choices) {
  const options = choices.map(([optionValue, optionLabel]) => `<option value="${optionValue}"${value === optionValue ? " selected" : ""}>${optionLabel}</option>`).join("");
  return `<div class="setting-row">
    <span class="setting-copy"><span class="setting-label">${label}</span></span>
    <select class="select-control" aria-label="${label}" data-pref="${key}">${options}</select>
  </div>`;
}

function rangeControl(label, key, value, min, max, unit, note = "") {
  return `<div class="range-row"><span class="range-stack"><label for="range-${key}">${label}${note ? `<span class="setting-note">${note}</span>` : ""}</label><input id="range-${key}" type="range" min="${min}" max="${max}" value="${value}" data-range="${key}" aria-label="${label}"></span><output class="range-value" data-range-output="${key}" for="range-${key}">${value}${unit}</output></div>`;
}

function categoryPanel(category, state) {
  switch (category) {
    case "network":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Wi-Fi</h3>${switchControl("Rádio Wi-Fi", "wifiEnabled", state.wifiEnabled, "Estado visual; o adaptador físico não é consultado.")}<div class="demo-action-row"><button class="button button--secondary" type="button" data-action="scan-networks">Procurar redes</button></div><p class="status-line" data-feedback="network">${state.wifiEnabled ? "Nenhuma rede pesquisada neste protótipo." : "Wi-Fi desativado na simulação."}</p></article>
        <article class="settings-card"><h3 class="settings-card-title">Ethernet</h3><div class="setting-row"><span class="setting-copy"><span class="setting-label">Conexão cabeada</span><span class="setting-note">Link, IP e rota padrão</span></span><span class="setting-value">Não consultado</span></div><p class="settings-card-description">A leitura real de endereço IP e conectividade requer um adaptador Linux.</p></article>
        <article class="settings-card settings-card--wide"><h3 class="settings-card-title">Conectividade do dispositivo</h3><p class="settings-card-description">O botão abaixo alterna apenas o estado de demonstração. Ele não desconecta a rede real nem testa a internet.</p><div class="demo-action-row"><button class="button button--secondary" type="button" data-action="test-internet">Testar conexão</button><button class="button button--quiet" type="button" data-action="toggle-offline">${state.offlineDemo ? "Encerrar demonstração offline" : "Demonstrar modo offline"}</button></div><p class="status-line" data-feedback="internet">${state.offlineDemo ? "Modo offline demonstrativo ativo." : "Estado da internet não verificado."}</p></article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span><strong>Disponível sem internet:</strong> a tela inicial, as configurações, a biblioteca e o menu de energia continuam acessíveis. Serviços de streaming precisam de conexão.</span></div>
      </div>`;
    case "bluetooth":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Rádio Bluetooth</h3>${switchControl("Bluetooth", "bluetoothEnabled", state.bluetoothEnabled, "Pareamento e estado real dependem do BlueZ no Linux.")}<div class="demo-action-row"><button class="button button--secondary" type="button" data-action="scan-bluetooth"${state.bluetoothEnabled ? "" : " disabled"}>Procurar dispositivos</button></div><p class="status-line" data-feedback="bluetooth">${state.bluetoothEnabled ? "Nenhum dispositivo pesquisado neste protótipo." : "Bluetooth desativado na simulação."}</p></article>
        <article class="settings-card"><h3 class="settings-card-title">Dispositivos esperados</h3><div class="setting-row"><span class="setting-copy"><span class="setting-label">Teclado e mouse</span><span class="setting-note">Entrada para a navegação da TV</span></span><span class="setting-value">Não consultados</span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">Fones de ouvido</span><span class="setting-note">Saída de áudio sem fio</span></span><span class="setting-value">Não consultados</span></div></article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span>O protótipo não procura, pareia nem remove periféricos. O Linux deve validar e executar cada operação pelo adaptador nativo.</span></div>
      </div>`;
    case "display":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Resolução e HDMI</h3>${selectControl("Resolução da tela", "resolution", state.resolution, [["1280 × 720", "1280 × 720 · 720p"], ["1920 × 1080", "1920 × 1080 · 1080p"]])}${selectControl("Taxa de atualização", "refreshRate", state.refreshRate, [["60 Hz", "60 Hz"], ["50 Hz", "50 Hz"]])}</article>
        <article class="settings-card"><h3 class="settings-card-title">Escala e enquadramento</h3>${selectControl("Escala da interface", "displayScale", state.displayScale, [["100%", "100%"], ["110%", "110%"], ["125%", "125%"]])}${rangeControl("Ajuste de overscan", "overscan", state.overscan, 0, 10, "%", "Área de margem demonstrativa")}</article>
        <article class="settings-card settings-card--wide"><h3 class="settings-card-title">Ajustes visuais</h3>${rangeControl("Brilho", "brightness", state.brightness, 0, 100, "%", "Ajuste visual; não controla a retroiluminação HDMI")}${switchControl("Movimento suave", "animationsEnabled", state.animationsEnabled, "Respeita a preferência de movimento reduzido do navegador.")}</article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span>Selecionar uma opção aqui não altera o monitor conectado. A ferramenta xrandr ou o compositor da sessão é que deve aplicar a resolução no Linux.</span></div>
      </div>`;
    case "audio":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Saída de áudio</h3>${selectControl("Dispositivo de saída", "audioOutput", state.audioOutput, [["HDMI", "HDMI · dispositivo esperado"], ["Fones", "Fones de ouvido"], ["Padrao", "Padrão do sistema"]])}<p class="settings-card-description">Dispositivos e conexões reais não são enumerados pelo navegador.</p></article>
        <article class="settings-card"><h3 class="settings-card-title">Volume</h3>${rangeControl("Volume principal", "volume", state.volume, 0, 100, "%")}${switchControl("Silenciar", "muted", state.muted, "Somente o estado do protótipo será alterado.")}</article>
        <article class="settings-card settings-card--wide"><h3 class="settings-card-title">Teste de áudio</h3><p class="settings-card-description">Um teste real deve tocar um tom curto pela saída escolhida, sem reproduzir áudio automaticamente ao abrir esta tela.</p><div class="demo-action-row"><button class="button button--secondary" type="button" data-action="test-audio">Testar saída</button></div><p class="status-line" data-feedback="audio">Nenhum teste de áudio foi executado.</p></article>
      </div>`;
    case "personalization":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Aparência</h3>${selectControl("Tema", "theme", state.theme, [["escuro", "Escuro"], ["azul-noite", "Azul noite"]])}${selectControl("Cor de destaque", "accent", state.accent, [["lavanda", "Lavanda suave"], ["azul", "Azul profundo"]])}${selectControl("Papel de parede", "wallpaper", state.wallpaper, [["horizonte", "Horizonte noturno"], ["minimalista", "Minimalista"]])}</article>
        <article class="settings-card"><h3 class="settings-card-title">Preferências</h3>${selectControl("Idioma", "language", state.language, [["pt-BR", "Português (Brasil)"], ["en-US", "Inglês (Estados Unidos)"]])}${selectControl("Relógio", "clockFormat", state.clockFormat, [["24h", "24 horas"], ["12h", "12 horas"]])}</article>
        <article class="settings-card settings-card--wide"><h3 class="settings-card-title">Movimento e organização</h3>${switchControl("Transições sutis", "animationsEnabled", state.animationsEnabled, "Reduza o movimento para priorizar legibilidade e desempenho.")}${switchControl("Mostrar prévias animadas", "animatedPreviews", state.animatedPreviews, "Desativado por padrão para preservar recursos.", true)}</article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span>O catálogo e a interface deste protótipo permanecem em português brasileiro. Preferências são temporárias e não alteram o sistema.</span></div>
      </div>`;
    case "datetime":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Sincronização</h3>${switchControl("Data e hora automáticas", "autoTime", state.autoTime, "Sincronização de rede deve ser configurada no Debian.")}${selectControl("Fuso horário", "timeZone", state.timeZone, [["America/Sao_Paulo", "Brasília · São Paulo"], ["America/Manaus", "Manaus"], ["America/Recife", "Recife"], ["America/Rio_Branco", "Rio Branco"]])}<div class="demo-action-row"><button class="button button--secondary" type="button" data-action="sync-time">Verificar sincronização</button></div><p class="status-line" data-feedback="time">${state.autoTime ? "Estado do NTP não consultado." : "Ajuste manual disponível como demonstração."}</p></article>
        <article class="settings-card"><h3 class="settings-card-title">Data e hora manual</h3><p class="settings-card-description">Um relógio de BIOS incorreto exige sincronização confiável antes de usar HTTPS. Nunca ignore certificados ou assinaturas.</p><div class="setting-row"><label class="setting-label" for="manual-clock">Data e hora</label><input class="select-control" id="manual-clock" type="datetime-local" value="${currentLocalDateTime()}"${state.autoTime ? " disabled" : ""}></div><div class="demo-action-row"><button class="button button--secondary" type="button" data-action="set-time"${state.autoTime ? " disabled" : ""}>Aplicar no protótipo</button></div><p class="status-line" data-feedback="manual-time">O relógio real do Debian não será alterado.</p></article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span><strong>Importante:</strong> falhas de certificados e assinaturas devem ser corrigidas com data, hora e cadeia de confiança corretas — não contornadas.</span></div>
      </div>`;
    case "system":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Perfil de hardware-alvo</h3><div class="setting-row"><span class="setting-copy"><span class="setting-label">Placa-mãe</span></span><span class="setting-value">PCWare IPX1800G2</span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">Processador</span><span class="setting-note">2 núcleos · 2 threads · 2,41 GHz</span></span><span class="setting-value">Celeron J1800</span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">Memória e disco</span></span><span class="setting-value">4 GB · SSD 120 GB</span></div></article>
        <article class="settings-card"><h3 class="settings-card-title">Software</h3><div class="setting-row"><span class="setting-copy"><span class="setting-label">Sistema operacional</span></span><span class="setting-value">Debian 13 · x86-64</span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">NEXUS TV OS</span></span><span class="setting-value">0.3.0</span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">Firefox ESR</span><span class="setting-note">Perfil existente preservado</span></span><span class="setting-value">Via launcher</span></div></article>
        <article class="settings-card settings-card--wide"><h3 class="settings-card-title">Monitoramento sob demanda</h3><div class="setting-row"><span class="setting-copy"><span class="setting-label">CPU, memória, disco e temperatura</span><span class="setting-note">Leituras físicas são feitas somente quando a página de sistema está aberta.</span></span><span class="setting-value">Não consultados</span></div><div class="demo-action-row"><button class="button button--secondary" type="button" data-action="maintenance-menu">Manutenção e recuperação</button></div></article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span>Os valores acima descrevem o hardware-alvo informado; não são telemetria desta máquina. A sessão XFCE deve continuar disponível até a validação completa da sessão de TV.</span></div>
      </div>`;
    case "updates":
      return `<div class="settings-cards">
        <article class="settings-card"><h3 class="settings-card-title">Versão instalada</h3><div class="update-version-row"><span class="version-label">Launcher NEXUS TV</span><span class="version-value">0.3.0 <small>instalada</small></span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">Versão mais recente</span><span class="setting-note">O canal não é consultado pelo protótipo.</span></span><span class="setting-value">Não verificada</span></div><div class="demo-action-row"><button class="button button--primary" type="button" data-action="check-updates">Verificar atualizações</button><button class="button button--secondary" type="button" data-action="simulate-update">Ver demonstração</button></div><p class="status-line" id="update-status" aria-live="polite">A atualização real permanece no launcher Python.</p></article>
        <article class="settings-card"><h3 class="settings-card-title">Segurança e recuperação</h3><div class="setting-row"><span class="setting-copy"><span class="setting-label">Assinatura RSA 3072 + SHA-256</span><span class="setting-note">Verificada pelo atualizador existente</span></span><span class="setting-value">No launcher</span></div><div class="setting-row"><span class="setting-copy"><span class="setting-label">Restaurar versão anterior</span><span class="setting-note">Usa o backup criado pelo atualizador.</span></span><button class="button button--quiet" type="button" data-action="rollback">Restaurar</button></div></article>
        <article class="settings-card settings-card--wide"><h3 class="settings-card-title">Notas da versão 0.3.0</h3><ul class="update-notes"><li>Menu responsivo com cartões compactos e foco de teclado.</li><li>Launcher permanece visível atrás do Firefox em modo quiosque.</li><li>Atalhos para as configurações do Debian e para o atualizador assinado.</li><li>A sessão XFCE continua disponível para recuperação.</li></ul></article>
        <div class="demo-note settings-card--wide"><span class="note-icon" aria-hidden="true">i</span><span><strong>Esta tela não baixa nem instala software.</strong> O atualizador existente substitui apenas o launcher, mantém a verificação de assinatura, gera backup e oferece rollback. Não atualiza pacotes do Debian.</span></div>
      </div>`;
    default:
      return "";
  }
}

function currentLocalDateTime() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function renderSettingsNavigation(activeCategory) {
  return settingsCategories.map(({ id, label, icon }) => `<button class="settings-nav-item" type="button" data-setting-category="${id}" aria-current="${id === activeCategory ? "page" : "false"}"><span class="settings-nav-icon">${navigationIcons[icon]}</span><span class="settings-nav-label">${label}</span></button>`).join("");
}

export function renderSettingsPanel(category, state) {
  const panel = panels[category] ?? panels.network;
  return `<section class="settings-panel" aria-labelledby="settings-panel-title" tabindex="-1"><header class="settings-panel-heading"><p class="eyebrow">CONFIGURAÇÕES DO DISPOSITIVO</p><h2 id="settings-panel-title">${panel.title}</h2><p>${panel.description}</p></header>${categoryPanel(category, state)}</section>`;
}
