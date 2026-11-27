export const applications = [
  {
    id: "netflix",
    name: "Netflix",
    kind: "streaming",
    integrated: true,
    tested: true,
    availability: "Testado neste hardware com Firefox ESR e Widevine.",
    description: "Testado neste hardware informado com Firefox ESR e Widevine.",
  },
  {
    id: "youtube",
    name: "YouTube",
    kind: "streaming",
    integrated: true,
    tested: false,
    availability: "Configurado no launcher; teste no hardware pendente.",
    description: "URL configurado no launcher atual; validação neste hardware está pendente.",
  },
  {
    id: "prime-video",
    name: "Prime Video",
    kind: "streaming",
    integrated: true,
    tested: false,
    availability: "Configurado no launcher; teste no hardware pendente.",
    description: "URL configurado no launcher atual; validação neste hardware está pendente.",
  },
  {
    id: "globoplay",
    name: "Globoplay",
    kind: "streaming",
    integrated: true,
    tested: false,
    availability: "Configurado no launcher; teste no hardware pendente.",
    description: "URL configurado no launcher atual; validação neste hardware está pendente.",
  },
  {
    id: "disney-plus",
    name: "Disney+",
    kind: "streaming",
    integrated: false,
    description: "Ainda não integrado ao launcher 0.3.0.",
  },
  {
    id: "max",
    name: "Max",
    kind: "streaming",
    integrated: false,
    description: "Ainda não integrado ao launcher 0.3.0.",
  },
  {
    id: "spotify",
    name: "Spotify",
    kind: "streaming",
    integrated: false,
    description: "Ainda não integrado ao launcher 0.3.0.",
  },
  {
    id: "plex",
    name: "Plex",
    kind: "streaming",
    integrated: false,
    description: "Ainda não integrado ao launcher 0.3.0.",
  },
  {
    id: "local-media",
    name: "Mídia local",
    kind: "local",
    integrated: false,
    description: "Reprodutor local em desenvolvimento; não abre arquivos neste protótipo.",
  },
];

export const settingsApplication = {
  id: "settings",
  name: "Sistema",
  kind: "system",
  integrated: true,
  tested: false,
  internal: true,
  availability: "Painel interno demonstrativo.",
  description: "Preferências visuais do protótipo; controles do Debian exigem integração nativa.",
};

export const allApplications = [...applications, settingsApplication];

export const navigationIcons = {
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3.5 10 8.5-7 8.5 7v10.5H14v-6h-4v6H3.5V10Z"/></svg>',
  apps: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="m19.1 13.8 1.1 1.9-2.4 2.4-1.9-1.1a7.8 7.8 0 0 1-2.2.9L13 20h-2l-.7-2.1a7.8 7.8 0 0 1-2.2-.9l-1.9 1.1-2.4-2.4 1.1-1.9a7.8 7.8 0 0 1-.9-2.2L2 11v-2l2.1-.7a7.8 7.8 0 0 1 .9-2.2L3.9 4.2l2.4-2.4 1.9 1.1a7.8 7.8 0 0 1 2.2-.9L11 0h2l.7 2.1a7.8 7.8 0 0 1 2.2.9l1.9-1.1 2.4 2.4-1.1 1.9a7.8 7.8 0 0 1 .9 2.2L22 9v2l-2.1.7a7.8 7.8 0 0 1-.8 2.1Z" transform="translate(1 2) scale(.92)"/></svg>',
  network: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.5a13 13 0 0 1 17 0M6.8 13a8 8 0 0 1 10.4 0m-7.1 3.4a3 3 0 0 1 3.8 0M12 20h.01"/></svg>',
  bluetooth: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10-5 4V3l5 4L7 17"/></svg>',
  display: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>',
  audio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12.5-2.5a6.4 6.4 0 0 1 0 9m2.5-12a10 10 0 0 1 0 15"/></svg>',
  personalization: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.5 1.5 0 0 1 1.1-2.5H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z"/><path d="M7.5 11h.01M10 7h.01m5 1h.01"/></svg>',
  system: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>',
  time: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
  update: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4.5 16a8 8 0 0 0 13.7 2M4 17v-5h5m10.5-4a8 8 0 0 0-13.7-2"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
};

export function applicationMark(id) {
  const marks = {
    netflix: '<span class="app-mark app-mark--netflix">N</span>',
    youtube: '<span class="app-mark app-mark--youtube"><svg viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" d="M31.3 3.8a4 4 0 0 0-2.8-2.9C26 .2 16 .2 16 .2s-10 0-12.5.7A4 4 0 0 0 .7 3.8 41 41 0 0 0 0 12a41 41 0 0 0 .7 8.2 4 4 0 0 0 2.8 2.9c2.5.7 12.5.7 12.5.7s10 0 12.5-.7a4 4 0 0 0 2.8-2.9A41 41 0 0 0 32 12a41 41 0 0 0-.7-8.2ZM12.8 17V7l8.3 5-8.3 5Z"/></svg></span>',
    "prime-video": '<span class="app-mark app-mark--prime">prime</span>',
    globoplay: '<span class="app-mark app-mark--globoplay"></span>',
    "disney-plus": '<span class="app-mark app-mark--disney">Disney+</span>',
    max: '<span class="app-mark app-mark--max">max</span>',
    spotify: '<span class="app-mark app-mark--spotify"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M6.2 9.1c4-1.2 8.2-.8 11.6 1.2M7 12.3c3.3-1 6.8-.6 9.8 1.1m-8.5 2.1c2.5-.7 5-.4 7.2.8" fill="none" stroke="#17251f" stroke-linecap="round" stroke-width="1.4"/></svg></span>',
    plex: '<span class="app-mark app-mark--plex">plex</span>',
    "local-media": '<span class="app-mark app-mark--media"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m10 9 5 3-5 3V9Z" fill="currentColor"/></svg></span>',
    settings: '<span class="app-mark app-mark--settings"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M19 13.6 20 15l-2 2-1.5-.9a7 7 0 0 1-1.8.7L14 18.5h-3l-.7-1.7a7 7 0 0 1-1.8-.7L7 17l-2-2 1-1.5a7 7 0 0 1-.7-1.8L3.5 11v-2l1.8-.7A7 7 0 0 1 6 6.5L5 5l2-2 1.5 1a7 7 0 0 1 1.8-.7L11 1.5h3l.7 1.8a7 7 0 0 1 1.8.7L18 3l2 2-1 1.5a7 7 0 0 1 .7 1.8l1.8.7v2l-1.8.7a7 7 0 0 1-.7 1.9Z" transform="translate(.5 2) scale(.96)" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5"/></svg></span>',
  };
  return marks[id] ?? '<span class="app-mark" aria-hidden="true">N</span>';
}
