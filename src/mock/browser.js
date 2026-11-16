/**
 * Mock de ambiente NUI (FiveM) para rodar a mecânica no navegador durante o dev.
 * Tudo atrás de `import.meta.env.DEV && isBrowser()` → some no `vite build` e não
 * ativa dentro do CEF do jogo.
 */
import isBrowser from "@utils/isBrowser";
import catalog from "@data/catalog";

if (import.meta.env.DEV && isBrowser()) {

  const notifyResult = (success, message, result = success) => {
    if (message) {
      window.postMessage({
        Action: "Notify",
        Payload: { Title: success ? "Sucesso" : "Atenção", Message: message, Type: success ? "verde" : "amarelo" },
      }, "*");
    }

    return result;
  };

  const RESOURCE = "lscustoms";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-vehicle.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  // ── Admin (painel de administração: Mecânicas/Preços) ─────────────────────────
  // `groups` não vem do theme.json real — mesclado aqui só para o painel
  // admin (aba Grupos de Mecânicas) ter dados pra exibir no mock.
  const groups = {
    Admin: { Name: "Administração" },
    PitStop: { Name: "Oficina (PitStop)" },
    Mechanic: { Name: "Mecânicos" },
  };

  const knownUsers = {
    1: "João Silva",
    12: "Marina Costa",
    24: "Arthur Ribeiro",
  };

  // 3 Mecânicas: cobre com/sem Groups, com/sem Passports, 1/2/3 baias —
  // coordenadas reais das antigas `Locations` (agora migradas como baias de
  // uma única mecânica no banco).
  let nextShopId = 4;
  let shops = [
    {
      Id: 1,
      Name: "Los Santos Customs",
      Logo: "lscustoms.webp",
      Coords: [
        { x: 724.57, y: -1401.61, z: 26.89, Heading: 90.71 },
        { x: 724.45, y: -1393.18, z: 26.86, Heading: 90.71 },
        { x: 740.84, y: -1374.05, z: 26.89, Heading: 272.13 },
      ],
      Groups: [],
      Passports: [],
    },
    {
      Id: 2,
      Name: "Rampart (Mecânicos)",
      Logo: "lscustoms.webp",
      Coords: [{ x: 725.08, y: -1375.25, z: 37.63, Heading: 87.88 }],
      Groups: ["Mechanic"],
      Passports: [],
    },
    {
      Id: 3,
      Name: "Oficina Exclusiva",
      Logo: "lscustoms.webp",
      Coords: [
        { x: 741.79, y: -1386.19, z: 37.71, Heading: 274.97 },
        { x: 741.8, y: -1382.59, z: 37.71, Heading: 269.3 },
      ],
      Groups: [],
      Passports: [{ Passport: 12, Name: "Marina Costa" }],
    },
  ];

  // Preços: 42 categorias fixas + 5 de Upgrade com Tiers (%) — mesma forma
  // que `lscustoms_prices` no banco (Price XOR Tiers, nunca os dois).
  const UPGRADE_CATEGORIES = [
    "EngineUpgrade",
    "BrakeUpgrade",
    "TransmissionUpgrade",
    "SuspensionUpgrade",
    "ShieldingUpgrade",
  ];
  let prices = Object.keys(catalog).map((Category, index) =>
    UPGRADE_CATEGORIES.includes(Category)
      ? { Category, Price: null, Tiers: [1, 2, 3, 8, 9, 10] }
      : { Category, Price: 500 + (index % 20) * 100, Tiers: null },
  );

  const adminPayload = (Form) => ({
    Shops: clone(shops),
    Prices: clone(prices),
    ...(Form ? { Form: clone(Form) } : {}),
  });

  const realFetch = window.fetch.bind(window);
  let themeCache = null;
  const getTheme = async () => {
    if (!themeCache) {
      try {
        themeCache = await (await realFetch(THEME_URL)).json();
      } catch {
        themeCache = null; // usa defaults do registerTheme
      }
    }
    return { ...(themeCache || {}), groups };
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
    AirSuspension: { Installed: 0, Selected: 0, Price: 2500 },
    Pops: { Installed: 0, Selected: 0, Price: 1500 },
    Wastegate: { Installed: 0, Selected: 0, Price: 1500 },
    Purge: { Installed: 0, Selected: 0, Price: 1500 },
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
      ChameleonColour: { Selected: -1, Installed: -1, Price: 5000 },
      PearlescentColour: { Selected: 27, Installed: 0, Price: 1000 },
      WheelColour: { Selected: 0, Installed: 0, Price: 1000 },
      DashboardColour: { Selected: 64, Installed: 0, Price: 1000 },
      InteriorColour: { Selected: 53, Installed: 0, Price: 1000 },
    },
    // rodas — categorias e ajustes disponíveis
    Wheels: {
      CamberFront: { Installed: 0, Selected: 0, Price: 1500 },
      CamberRear: { Installed: 0, Selected: 0, Price: 1500 },
      OffsetFront: { Installed: 0.8, Selected: 0.8, Price: 1500 },
      OffsetRear: { Installed: 0.8, Selected: 0.8, Price: 1500 },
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

  let mockCustoms = null;
  const calculateMockPrice = (customs) => {
    let total = 0;
    const addIfChanged = (current, original) => {
      if (
        current &&
        original &&
        JSON.stringify(current.Selected) !== JSON.stringify(original.Selected)
      )
        total += Number(current.Price) || 0;
    };

    // O snapshot original fica embutido no mock para simular o total vindo do Lua.
    // Como o frontend recebe o mesmo objeto, guardamos a primeira versão antes
    // das alterações para comparar apenas o que será cobrado.
    for (const [key, current] of Object.entries(customs || {})) {
      if (key === "Respray" || key === "Wheels" || key === "VehicleExtras")
        continue;
      const original = mockOriginalCustoms?.[key];
      if (original) addIfChanged(current, original);
    }
    for (const [group, entries] of Object.entries({
      Respray: customs?.Respray,
      Wheels: customs?.Wheels,
      VehicleExtras: customs?.VehicleExtras,
    })) {
      for (const [key, current] of Object.entries(entries || {})) {
        const original = mockOriginalCustoms?.[group]?.[key];
        if (original) addIfChanged(current, original);
      }
    }
    return total;
  };
  let mockOriginalCustoms = null;

  const callbacks = {
    Theme: () => getTheme(),
    PreviewExhaust: () => ({}),
    Apply: (b) => {
      console.log("[mock] Apply", b);
      if (!mockCustoms || !b?.Index) return {};

      const target =
        b.Index === "Respray" || b.Index === "Wheels"
          ? mockCustoms[b.Index]?.[b.Category]
          : b.Index === "VehicleExtras"
            ? mockCustoms.VehicleExtras?.[b.Item]
            : mockCustoms[b.Index];
      if (target) {
        if (b.Index === "Respray") {
          target.Selected =
            b.Type !== undefined
              ? { Type: b.Type, Color: b.Color }
              : b.Color;
        } else if (b.Index === "Wheels") {
          target.Selected =
            b.Value !== undefined
              ? b.Value
              : b.Color !== undefined
              ? b.Color
              : b.Enable !== undefined
                ? b.Enable
                : b.Item;
        } else if (b.Index === "VehicleExtras") {
          target.Selected = b.Enable;
        } else if (b.Index === "Neons" || b.Index === "Xenons") {
          if (b.Type === "Toggle") target.Selected.Enable = b.Enable;
          if (b.Type === "Color") target.Selected.Color = b.Color;
        } else if (b.Index === "AirSuspension") {
          target.Selected = b.Value;
        } else if (b.Index === "Turbo") {
          target.Selected = b.Enable ? 1 : 0;
        } else {
          target.Selected = b.Item;
        }
      }
      send("Price", calculateMockPrice(mockCustoms));
      return {};
    },
    Save: () => (console.log("[mock] Save"), true),
    Camera: () => ({}),
    Close: () => ({}),

    // ── Admin ────────────────────────────────────────────────────────────
    AdminClose: () => {
      console.log("[mock] AdminClose");
      return true;
    },

    SaveShop: (body) => {
      const current = body.Id ? shops.find((s) => s.Id === body.Id) : null;
      const name = (body.Name || "").trim();
      if (!name)
        return notifyResult(false, "Informe um nome para a mecânica.");
      if (!body.Coords || !body.Coords.length)
        return notifyResult(false, "Adicione ao menos uma baia no mapa.");

      const saved = {
        Id: current ? current.Id : nextShopId++,
        Name: name,
        Logo: body.Logo || "lscustoms.webp",
        Coords: clone(body.Coords),
        Groups: [...(body.Groups || [])],
        Passports: (body.Passports || []).map((p) => ({
          Passport: p.Passport,
          Name: p.Name,
        })),
      };
      const index = shops.findIndex((s) => s.Id === saved.Id);
      if (index >= 0) shops.splice(index, 1, saved);
      else shops.push(saved);
      shops.sort((a, b) => a.Id - b.Id);

      return notifyResult(true, current ? "Mecânica atualizada." : "Mecânica criada.", clone(saved));
    },

    DeleteShop: ({ Id }) => {
      shops = shops.filter((s) => s.Id !== Id);
      return true;
    },

    PlayerName: ({ Passport }) => {
      const id = Number(Passport);
      if (!id || id > 99999) return false;
      return { Passport: id, Name: knownUsers[id] || `Usuário ${id}` };
    },

    GoToShop: ({ Id }) => {
      console.log(`[mock] Teleporte simulado para a mecânica #${Id}.`);
      return shops.some((s) => s.Id === Id);
    },

    // No jogo isto abre uma sessão contínua no mundo (fantasma via
    // vRP.ObjectControlling, mostra as baias já existentes, deixa adicionar
    // quantas quiser com H, finaliza com F); o mock só simula o resultado
    // final adicionando uma baia aleatória antes de reabrir o painel.
    SelectShopBays: (body) => {
      const form = clone(body);
      form.Coords = form.Coords || [];
      const base = form.Coords[0] || { x: 0, y: 0, z: 30 };
      form.Coords.push({
        x: base.x + (Math.random() * 6 - 3),
        y: base.y + (Math.random() * 6 - 3),
        z: base.z,
        Heading: Math.round(Math.random() * 359),
      });
      setTimeout(() => send("AdminClose"), 10);
      setTimeout(() => send("AdminOpen", adminPayload(form)), 80);
      return true;
    },

    SavePrices: (body) => {
      const rows = Array.isArray(body) ? body : [];
      for (const row of rows) {
        if (!prices.some((p) => p.Category === row.Category)) {
          return notifyResult(false, `Categoria "${row.Category}" não existe.`);
        }
      }
      for (const row of rows) {
        const existing = prices.find((p) => p.Category === row.Category);
        existing.Price = row.Price ?? null;
        existing.Tiers = row.Tiers ? [...row.Tiers] : null;
      }
      return notifyResult(true, "Preços salvos.", clone(prices));
    },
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

  window.nui = {
    send,
    open: () => {
      mockCustoms = buildCustoms();
      mockOriginalCustoms = clone(mockCustoms);
      send("Open", { Logo: "lscustoms.webp", Customs: clone(mockCustoms) });
      setTimeout(() => send("Price", calculateMockPrice(mockCustoms)), 0);
    },
    close: () => send("Close"),
    price: (v) => send("Price", v),

    /** Abre o painel de administração (Mecânicas/Preços) */
    openAdmin: () => send("AdminOpen", adminPayload()),

    /** Fecha o painel de administração */
    closeAdmin: () => send("AdminClose"),

    /** Abre o painel admin já com uma Mecânica em edição (testa reabertura pós SelectShopBays) */
    openShop: (id) => {
      const shop = shops.find((s) => s.Id === Number(id));
      if (!shop) {
        console.warn("[mock] mecânica não encontrada:", id);
        return;
      }
      send("AdminOpen", adminPayload(shop));
    },

    /** Simula ShopUpdated/ShopRemoved/PricesUpdated isolados (outro admin salvando em paralelo) */
    broadcastShop: (id) => {
      const shop = shops.find((s) => s.Id === Number(id));
      if (shop) send("ShopUpdated", clone(shop));
    },
    removeShopBroadcast: (id) => send("ShopRemoved", Number(id)),
    broadcastPrices: () => send("PricesUpdated", clone(prices)),
  };

  setTimeout(() => {
    window.nui.open();
    console.log(
      [
        "%c[mock] LS Customs — helpers (window.nui):",
        "  nui.open()            // abre com Customs de exemplo",
        "  nui.close()           // fecha",
        "  nui.price(12345)      // atualiza o total",
        "",
        "  nui.openAdmin()          // abre o painel admin (Mecânicas/Preços)",
        "  nui.closeAdmin()         // fecha o painel admin",
        "  nui.openShop(id)         // abre o admin com uma Mecânica em edição (1-3)",
        "  nui.broadcastShop(id)    // simula outro admin salvando essa Mecânica",
        "  nui.removeShopBroadcast(id) // simula outro admin excluindo essa Mecânica",
        "  nui.broadcastPrices()    // simula outro admin salvando Preços",
      ].join("\n"),
      "font-weight:bold",
    );
  }, 50);
}
