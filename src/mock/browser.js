/**
 * Mock de ambiente NUI (FiveM) para rodar a mecânica no navegador durante o dev.
 * Tudo atrás de `import.meta.env.DEV && isBrowser()` → some no `vite build` e não
 * ativa dentro do CEF do jogo.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "lscustoms";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-vehicle.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  const realFetch = window.fetch.bind(window);
  let themeCache = null;
  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      themeCache = await (await realFetch(THEME_URL)).json();
    } catch {
      themeCache = null; // usa defaults do registerTheme
    }
    return themeCache;
  };

  // Payload de exemplo do evento "Open" — o suficiente para navegar todas as telas.
  const part = (Amount, Price, Installed = -1, Selected = -1) => ({
    Amount,
    Price,
    Installed,
    Selected,
  });
  // TODAS as opções ativas/disponíveis (cada tela aparece cheia no preview).
  const buildCustoms = () => ({
    // peças simples (Page.vue) — todas as do catálogo
    TrimA: part(6, 1000, 0, 0),
    TrimB: part(4, 1000),
    Livery: part(8, 1200),
    Spoiler: part(5, 1500, 0, 0),
    ShifterLeaver: part(6, 700),
    Speaker: part(4, 900),
    DoorSpeaker: part(4, 900),
    Aerial: part(5, 600),
    Seats: part(7, 1800),
    EngineBlock: part(5, 1100),
    Horns: part(14, 500),
    Hood: part(7, 2500),
    ArchCover: part(4, 800),
    Plaque: part(6, 700),
    Ornaments: part(5, 600),
    Exhaust: part(4, 1800, 1, 1),
    AirFilter: part(5, 900),
    RollCage: part(6, 1600),
    Grille: part(6, 900),
    Hydraulic: part(3, 2200),
    Window: part(4, 700),
    Dial: part(6, 800),
    Dashboard: part(5, 1000),
    FrontBumper: part(8, 2000),
    RearBumper: part(6, 2000),
    RightFender: part(5, 1400),
    LeftFender: part(5, 1400),
    PlateVanity: part(6, 600),
    Trunk: part(4, 1500),
    SideSkirt: part(3, 1600),
    Strut: part(4, 1300),
    FuelTank: part(5, 1000),
    Roof: part(10, 1200),
    SteeringWheel: part(8, 1500),
    // upgrades (sem opção "nenhum")
    EngineUpgrade: part(4, 5000, 0, 0),
    BrakeUpgrade: part(3, 3000),
    TransmissionUpgrade: part(3, 4000),
    SuspensionUpgrade: part(4, 2500),
    ShieldingUpgrade: part(5, 6000),
    // toggles / especiais — ativos
    Turbo: { Selected: 1, Price: 8000 },
    Neons: { Selected: { Enable: true, Color: [255, 0, 255] }, Price: 2500 },
    Xenons: {
      Selected: { Enable: true, Color: 0 },
      Installed: { Color: -1 },
      Price: 1500,
    },
    WindowTint: { Selected: 0, Installed: 0, Price: 1200 },
    PlateHolder: { Selected: 0, Installed: 0, Price: 800 },
    VehicleExtras: {
      1: { Price: 500, Installed: 1, Selected: 1 },
      2: { Price: 500, Installed: 1, Selected: 1 },
      3: { Price: 500, Installed: 0, Selected: 0 },
      4: { Price: 500, Installed: 1, Selected: 1 },
    },
    // pintura — todas as 6 categorias
    Respray: {
      PrimaryColour: {
        Installed: { Type: 0, Color: [200, 30, 40] },
        Selected: { Type: 0, Color: [200, 30, 40] },
        Price: 1000,
      },
      SecondaryColour: {
        Installed: { Type: 0, Color: [30, 40, 200] },
        Selected: { Type: 0, Color: [30, 40, 200] },
        Price: 1000,
      },
      PearlescentColour: { Selected: 27, Installed: 0, Price: 1000 },
      WheelColour: { Selected: 0, Installed: 0, Price: 1000 },
      DashboardColour: { Selected: 64, Installed: 0, Price: 1000 },
      InteriorColour: { Selected: 53, Installed: 0, Price: 1000 },
    },
    // rodas — todas as 14 categorias
    Wheels: {
      Sport: part(20, 1500, 0, 0),
      Muscle: part(15, 1500),
      Lowrider: part(12, 1700),
      Suv: part(18, 1800),
      Offroad: part(14, 1600),
      Tuner: part(20, 2000),
      Highend: part(10, 2500),
      Bespokes: part(8, 3000),
      Originals: part(16, 1200),
      Streets: part(14, 1400),
      Super: part(12, 2200),
      Trackers: part(6, 1900),
      CustomTyres: { Selected: false, Price: 600 },
      TyreSmoke: { Selected: [255, 0, 0], Price: 800 },
    },
  });

  const callbacks = {
    Theme: () => getTheme(),
    Apply: (b) => (console.log("[mock] Apply", b), {}),
    Save: () => (console.log("[mock] Save"), true),
    Camera: () => ({}),
    Close: () => ({}),
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const m = /^https?:\/\/(?:lscustoms|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!m) return realFetch(input, init);
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* ignora */
    }
    const handler = callbacks[m[1]];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // Favicon + cena de fundo (a NUI é transparente; simula o jogo atrás dela).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () =>
      send("Open", { Logo: "lscustoms.webp", Customs: buildCustoms() }),
    close: () => send("Close"),
    price: (v) => send("Price", v),
  };

  setTimeout(() => {
    window.nui.open();
    console.log(
      [
        "%c[mock] LS Customs — helpers (window.nui):",
        "  nui.open()            // abre com Customs de exemplo",
        "  nui.close()           // fecha",
        "  nui.price(12345)      // atualiza o total",
      ].join("\n"),
      "font-weight:bold",
    );
  }, 50);
}
