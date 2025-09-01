import React, { useEffect, useMemo, useState } from "react";

/**
 * WedsApp – MVP con UI rinnovata + upgrade (versione pulita)
 * ✓ Tema chiaro/scuro con toggle e persistenza
 * ✓ Anteprima chat in tempo reale nel composer
 * ✓ Import CSV clienti (drag & drop o pulsante) con convalida
 * ✓ Selezione per Tag e Segmenti salvati
 * ✓ Template messaggi riutilizzabili (CRUD)
 * ✓ Toggle fatturazione Mensile/Annuale (mostra prezzi)
 * ➜ Incolla l'intero file in CodeSandbox (src/App.tsx)
 */

// =============== Tipi & Mock API ============================================

type Client = {
  id: string;
  name: string;
  phone: string;
  tags: string[];
  birthday?: string;
};

type MessageLog = { id: string; to: string; text: string; at: number };

type User = { id: string; email: string } | null;

type Settings = {
  plan: "Start" | "Pro" | "Elite";
  monthlyQuota: number;
  billing: "monthly" | "annual";
};

type Theme = "dark" | "light";

type MsgTemplate = { id: string; name: string; text: string };

type Segment = { id: string; name: string; tags: string[] };

const uid = () => Math.random().toString(36).slice(2, 9);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const STORAGE_KEY = "wedsapp_prototype_v4";

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
function saveStore(data: any) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const defaultSettings: Settings = {
  plan: "Start",
  monthlyQuota: 200,
  billing: "monthly",
};

function sampleClients(): Client[] {
  return [
    {
      id: "c_1",
      name: "Anna Bianchi",
      phone: "+39 333 111 2222",
      tags: ["manicure"],
      birthday: "1993-04-12",
    },
    {
      id: "c_2",
      name: "Marco Verdi",
      phone: "+39 347 555 6677",
      tags: ["capelli", "uomo"],
      birthday: "1989-10-28",
    },
    {
      id: "c_3",
      name: "Sara Neri",
      phone: "+39 320 999 0000",
      tags: ["massaggio"],
      birthday: "1991-01-30",
    },
  ];
}

const defaultTemplates: MsgTemplate[] = [
  {
    id: uid(),
    name: "Reminder appuntamento",
    text: "Ciao {{nome}}, ti ricordiamo l'appuntamento di domani alle {{ora}}.",
  },
  {
    id: uid(),
    name: "Buon compleanno",
    text: "Auguri {{nome}}! 🎉 Ti aspettiamo per un trattamento speciale.",
  },
  {
    id: uid(),
    name: "Promo mese",
    text: "Ciao {{nome}}, questo mese -20% su manicure. Ti va di prenotare?",
  },
];

const defaultSegments: Segment[] = [
  { id: uid(), name: "Clienti manicure", tags: ["manicure"] },
];

const fakeApi = {
  async login(email: string, _password: string): Promise<User> {
    await sleep(300);
    const user = { id: "u_" + uid(), email };
    const store = loadStore() || {
      clients: sampleClients(),
      messages: [],
      settings: defaultSettings,
      theme: "dark" as Theme,
      templates: defaultTemplates,
      segments: defaultSegments,
    };
    saveStore({ ...store, user });
    return user;
  },
  async logout() {
    await sleep(100);
    const store = loadStore() || {};
    saveStore({ ...store, user: null });
  },
  async getClients(): Promise<Client[]> {
    await sleep(120);
    return loadStore()?.clients || [];
  },
  async addClient(c: Omit<Client, "id">): Promise<Client> {
    await sleep(120);
    const s = loadStore() || {
      clients: [],
      messages: [],
      settings: defaultSettings,
    };
    const client = { ...c, id: uid() } as Client;
    const clients = [client, ...s.clients];
    saveStore({ ...s, clients });
    return client;
  },
  async addManyClients(list: Omit<Client, "id">[]): Promise<Client[]> {
    await sleep(150);
    const s = loadStore() || {
      clients: [],
      messages: [],
      settings: defaultSettings,
    };
    const news = list.map((c) => ({ ...c, id: uid() } as Client));
    saveStore({ ...s, clients: [...news, ...s.clients] });
    return news;
  },
  async updateClient(c: Client) {
    await sleep(120);
    const s = loadStore();
    if (!s) return c;
    const clients = s.clients.map((x: Client) => (x.id === c.id ? c : x));
    saveStore({ ...s, clients });
    return c;
  },
  async deleteClient(id: string) {
    await sleep(80);
    const s = loadStore();
    if (!s) return;
    const clients = s.clients.filter((x: Client) => x.id !== id);
    saveStore({ ...s, clients });
  },
  async sendMessage(to: Client[], text: string): Promise<MessageLog[]> {
    await sleep(220);
    const now = Date.now();
    const logs = to.map((c) => ({
      id: "m_" + uid(),
      to: c.phone,
      text,
      at: now,
    }));
    const s = loadStore() || {
      clients: [],
      messages: [],
      settings: defaultSettings,
    };
    saveStore({ ...s, messages: [...logs, ...(s.messages || [])] });
    return logs;
  },
  async getMessages(): Promise<MessageLog[]> {
    await sleep(100);
    return loadStore()?.messages || [];
  },
  async getTheme(): Promise<Theme> {
    await sleep(30);
    return (loadStore()?.theme as Theme) || "dark";
  },
  async setTheme(theme: Theme) {
    await sleep(30);
    const s = loadStore() || {};
    saveStore({ ...s, theme });
  },
  async getTemplates(): Promise<MsgTemplate[]> {
    await sleep(60);
    return loadStore()?.templates || defaultTemplates;
  },
  async addTemplate(t: Omit<MsgTemplate, "id">): Promise<MsgTemplate> {
    await sleep(60);
    const s = loadStore() || {};
    const tpl = { id: uid(), ...t };
    const templates = [tpl, ...(s.templates || [])];
    saveStore({ ...s, templates });
    return tpl;
  },
  async updateTemplate(t: MsgTemplate) {
    await sleep(60);
    const s = loadStore() || {};
    const templates = (s.templates || []).map((x: MsgTemplate) =>
      x.id === t.id ? t : x
    );
    saveStore({ ...s, templates });
    return t;
  },
  async deleteTemplate(id: string) {
    await sleep(60);
    const s = loadStore() || {};
    const templates = (s.templates || []).filter(
      (x: MsgTemplate) => x.id !== id
    );
    saveStore({ ...s, templates });
  },
  async getSegments(): Promise<Segment[]> {
    await sleep(60);
    return loadStore()?.segments || defaultSegments;
  },
  async addSegment(seg: Omit<Segment, "id">): Promise<Segment> {
    await sleep(60);
    const s = loadStore() || {};
    const segment = { id: uid(), ...seg };
    const segments = [...(s.segments || []), segment];
    saveStore({ ...s, segments });
    return segment;
  },
  async deleteSegment(id: string) {
    await sleep(60);
    const s = loadStore() || {};
    const segments = (s.segments || []).filter((x: Segment) => x.id !== id);
    saveStore({ ...s, segments });
  },
  async updateSettings(patch: Partial<Settings>) {
    await sleep(60);
    const s = loadStore() || { settings: defaultSettings };
    const settings = { ...s.settings, ...patch };
    saveStore({ ...s, settings });
    return settings as Settings;
  },
};

// =============== Utilità =====================================================

function normalizePhone(input: string): string | null {
  const s = input.trim();
  const cleaned = s.replace(/(?!^\+)[^0-9]/g, "");
  const withCC = cleaned.startsWith("+") ? cleaned : "+39" + cleaned;
  const digits = withCC.replace(/\D/g, "");
  if (digits.length < 9) return null;
  return withCC;
}

function parseCSV(text: string): {
  ok: Omit<Client, "id">[];
  errors: string[];
} {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { ok: [], errors: ["File vuoto"] };
  const header = lines[0].toLowerCase();
  let start = 0;
  const hasHeader = ["name", "phone"].every((k) => header.includes(k));
  if (hasHeader) start = 1;

  const ok: Omit<Client, "id">[] = [];
  const errors: string[] = [];

  for (let i = start; i < lines.length; i++) {
    const raw = lines[i];
    const cols: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let j = 0; j < raw.length; j++) {
      const ch = raw[j];
      if (ch === '"') {
        inQuotes = !inQuotes;
        continue;
      }
      if (ch === "," && !inQuotes) {
        cols.push(current.trim());
        current = "";
        continue;
      }
      current += ch;
    }
    cols.push(current.trim());

    const [name, phone, tags = "", birthday = ""] = cols;
    if (!name || !phone) {
      errors.push(`Riga ${i + 1}: nome/telefono mancanti`);
      continue;
    }
    const norm = normalizePhone(phone);
    if (!norm) {
      errors.push(`Riga ${i + 1}: telefono non valido (${phone})`);
      continue;
    }
    const tagArr = tags
      .split(/;|,/)
      .map((t) => t.trim())
      .filter(Boolean);
    const b =
      birthday && /^(\d{4})-(\d{2})-(\d{2})$/.test(birthday)
        ? birthday
        : undefined;
    ok.push({ name: name.trim(), phone: norm, tags: tagArr, birthday: b });
  }
  return { ok, errors };
}

// =============== Stili globali (inline) =====================================

function GlobalStyles() {
  return (
    <style>{`
      :root{
        --bg0:#062f2a; /* scuro profondo */
        --bg1:#075e54; /* WhatsApp dark */
        --bg2:#128C7E; /* WhatsApp green */
        --card:#0c3a35;
        --surface:#0f4640;
        --text:#eef7f5;
        --muted:#bce4dd;
        --accent:#25D366; /* WA brand */
        --accent-2:#1db954; /* tono brillante */
        --danger:#ff5a72;
        --glass: rgba(255,255,255,.06);
        --border: rgba(255,255,255,.12);
      }
      [data-theme="light"]{
        --bg0:#e7f5f1; --bg1:#dff3ee; --bg2:#bdebdc; --card:#ffffffaa; --surface:#ffffff; --text:#0f2a27; --muted:#2f625a; --accent:#21c85c; --accent-2:#17a34a; --danger:#e84c64; --glass: rgba(255,255,255,.8); --border: rgba(0,0,0,.08);
      }
      html, body, #root { height: 100%; }
      body{ margin:0; color:var(--text); font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Inter, Helvetica, Arial;
        background: radial-gradient(60vmax 60vmax at 120% -20%, rgba(37,211,102,.15), transparent 60%), radial-gradient(50vmax 50vmax at -10% 120%, rgba(18,140,126,.25), transparent 60%), linear-gradient(160deg, var(--bg1), var(--bg0)); }
      body::before{ content:""; position:fixed; inset:0; pointer-events:none; opacity:.18; background-image: radial-gradient(circle at 12px 12px, rgba(255,255,255,.12) 2px, transparent 2px), radial-gradient(circle at 36px 24px, rgba(255,255,255,.06) 1.5px, transparent 1.5px); background-size: 48px 48px, 48px 48px; }
      .container{ max-width: 1100px; margin: 0 auto; padding: 20px; }
      .card{ background: var(--glass); border:1px solid var(--border); backdrop-filter: blur(8px); border-radius: 18px; box-shadow: 0 20px 60px rgba(0,0,0,.15); }
      .btn{ appearance:none; border:none; border-radius: 999px; padding: 10px 16px; font-weight:700; cursor:pointer; transition: transform .06s ease, filter .2s; }
      .btn:active{ transform: translateY(1px); }
      .btn-primary{ background: linear-gradient(180deg, var(--accent), var(--accent-2)); color:#08352f; }
      .btn-secondary{ background: #114d45; color: var(--muted); border:1px solid var(--border); }
      [data-theme="light"] .btn-secondary{ background:#f2f8f6; color:#1f403a; }
      .btn-danger{ background: var(--danger); color:#fff; }
      .chip{ display:inline-flex; align-items:center; gap:6px; padding: 6px 10px; border-radius:999px; background:#0b3f39; border:1px solid var(--border); color:var(--muted); font-size:12px; }
      [data-theme="light"] .chip{ background:#eaf5f2; color:#276258; }
      table{ width:100%; border-collapse: collapse; }
      th, td{ padding: 10px 12px; border-bottom: 1px solid var(--border); }
      thead th{ text-align:left; color: var(--muted); font-weight:600; letter-spacing:.2px; }
      tr:hover{ background: rgba(255,255,255,.03); }
      [data-theme="light"] tr:hover{ background: rgba(0,0,0,.03); }
      input, textarea, select{ background:#0b3f39; color:var(--text); border:1px solid var(--border); border-radius: 12px; padding: 10px 12px; outline:none; width:100%; }
      [data-theme="light"] input, [data-theme="light"] textarea, [data-theme="light"] select{ background:#ffffff; color:#0f2a27; }
      input::placeholder, textarea::placeholder{ color:#8dbbb3 }
      .topbar{ position:sticky; top:0; z-index:10; backdrop-filter: blur(10px); border-bottom:1px solid var(--border); }
      .logo{ width:36px; height:36px; border-radius: 12px; display:grid; place-items:center; background:linear-gradient(180deg, var(--accent), var(--accent-2)); color:#05342f; font-weight:900; box-shadow: inset 0 -6px 18px rgba(0,0,0,.25); }
      .pill{ padding:6px 10px; border-radius:999px; background:#093a35; color:#fff; border:1px solid var(--border); }
      [data-theme="light"] .pill{ background:#1f8f4a; color:#fff; }
      .kbd{ font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; background:#092e2a; border:1px solid var(--border); padding:2px 6px; border-radius:6px; }
      .fab{ position: fixed; right: 24px; bottom: 24px; }
      .phone{ border-radius: 26px; background:#0e2e2a; border:1px solid var(--border); width: 320px; height: 620px; padding:12px; box-shadow: 0 20px 60px rgba(0,0,0,.25); }
      .screen{ border-radius: 20px; overflow:hidden; background: #e6ffef; height: 100%; display:flex; flex-direction:column; }
      .screen .header{ background:#075e54; color:#fff; font-weight:700; padding:10px 12px; }
      .screen .chat{ flex:1; padding:10px; display:flex; gap:8px; flex-direction:column; }
      .bubble{ max-width: 76%; padding:8px 12px; border-radius:16px; font-size:14px; box-shadow: 0 2px 6px rgba(0,0,0,.08); }
      .bubble.me{ align-self:flex-end; background:#d9fdd3; }
      .bubble.you{ align-self:flex-start; background:#fff; }
    `}</style>
  );
}

// =============== App =========================================================

export default function App() {
  const [user, setUser] = useState<User>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [messages, setMessages] = useState<MessageLog[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    fakeApi.getTheme().then((t) => setTheme(t));
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    fakeApi.setTheme(theme);
  }, [theme]);

  const sentThisMonth = useMemo(() => {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    return messages.filter((m) => m.at >= start.getTime()).length;
  }, [messages]);
  const quotaLeft = Math.max(0, settings.monthlyQuota - sentThisMonth);

  useEffect(() => {
    if (user) {
      fakeApi.getClients().then(setClients);
      fakeApi.getMessages().then(setMessages);
    }
  }, [user]);

  if (!user)
    return (
      <Login
        onLogin={async (e, p) => {
          const u = await fakeApi.login(e, p);
          setUser(u);
        }}
      />
    );

  return (
    <>
      <GlobalStyles />
      <header className="topbar" style={{ background: "rgba(6,47,42,.6)" }}>
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="logo">💬</div>
            <div>
              <div style={{ fontWeight: 800 }}>WedsApp</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                Dashboard · stile WhatsApp
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BillingBadge settings={settings} setSettings={setSettings} />
            <button
              className="btn btn-secondary"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Cambia tema"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <span className="pill" title="Utente">
              {user?.email}
            </span>
            <button
              className="btn btn-secondary"
              onClick={async () => {
                await fakeApi.logout();
                setUser(null);
              }}
            >
              Esci
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ display: "grid", gap: 16 }}>
        <Hero
          quotaLeft={quotaLeft}
          settings={settings}
          setSettings={setSettings}
        />
        <div
          style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}
        >
          <ClientsCard clients={clients} setClients={setClients} />
          <Composer
            quotaLeft={quotaLeft}
            clients={clients}
            onSend={async (sel, txt) => {
              const logs = await fakeApi.sendMessage(sel, txt);
              setMessages((l) => [...logs, ...l]);
            }}
          />
        </div>
        <ActivityCard messages={messages} />
      </main>

      <NewClientFAB onCreate={(c) => setClients((prev) => [c, ...prev])} />
    </>
  );
}

// =============== Componenti ==================================================

function Login({ onLogin }: { onLogin: (e: string, p: string) => void }) {
  const [email, setEmail] = useState("demo@wedsapp.io");
  const [pwd, setPwd] = useState("demo1234");
  return (
    <>
      <GlobalStyles />
      <div
        style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}
      >
        <div
          className="card"
          style={{ padding: 24, width: 420, textAlign: "center" }}
        >
          <div
            style={{
              display: "grid",
              placeItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <div
              className="logo"
              style={{ width: 56, height: 56, fontSize: 24 }}
            >
              💬
            </div>
            <h1 style={{ margin: 0 }}>Accedi a WedsApp</h1>
            <p style={{ margin: 0, color: "var(--muted)" }}>
              Prototipo locale: nessun server richiesto
            </p>
          </div>
          <div
            style={{
              textAlign: "left",
              display: "grid",
              gap: 10,
              marginTop: 12,
            }}
          >
            <label>Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tuo@email.it"
            />
            <label>Password</label>
            <input
              type="password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="••••••"
            />
            <button
              className="btn btn-primary"
              onClick={() => onLogin(email, pwd)}
            >
              Entra
            </button>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Suggerimento: copia/incolla questo file in{" "}
              <span className="kbd">src/App.tsx</span> su CodeSandbox.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function BillingBadge({
  settings,
  setSettings,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
}) {
  const prices = { Start: 19, Pro: 39, Elite: 99 } as const;
  const monthly = prices[settings.plan];
  const annualTotal = monthly * 10; // 2 mesi gratis
  const annualEffective = Math.round((annualTotal / 12) * 100) / 100; // €/mese eff.
  const isAnnual = settings.billing === "annual";
  return (
    <div
      className="pill"
      style={{ display: "flex", alignItems: "center", gap: 8 }}
    >
      {isAnnual
        ? `€${annualEffective}/mese · fatt. €${annualTotal}/anno`
        : `€${monthly}/mese`}
      <button
        className="btn btn-secondary"
        onClick={() => {
          const b = isAnnual ? "monthly" : "annual";
          setSettings({ ...settings, billing: b });
          fakeApi.updateSettings({ billing: b });
        }}
      >
        {isAnnual ? "Mensile" : "Annuale"}
      </button>
    </div>
  );
}

function Hero({
  quotaLeft,
  settings,
  setSettings,
}: {
  quotaLeft: number;
  settings: Settings;
  setSettings: (s: Settings) => void;
}) {
  const used = Math.min(1, 1 - quotaLeft / settings.monthlyQuota);
  const planColor =
    settings.plan === "Elite"
      ? "#ffd166"
      : settings.plan === "Pro"
      ? "#4ee3a1"
      : "#25D366";
  return (
    <section className="card" style={{ padding: 16 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.3fr 1fr",
          gap: 16,
          alignItems: "center",
        }}
      >
        <div>
          <h2 style={{ margin: "2px 0 6px" }}>
            Gestisci clienti e messaggi in un’unica app
          </h2>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Stile familiare, meno no‑show, più tempo per i tuoi clienti.
          </p>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 12,
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Messaggi disponibili (mese)
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <div style={{ fontSize: 28, fontWeight: 900 }}>{quotaLeft}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                / {settings.monthlyQuota}
              </div>
            </div>
            <div
              style={{
                height: 8,
                background: "rgba(255,255,255,.08)",
                borderRadius: 999,
                overflow: "hidden",
                marginTop: 6,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${used * 100}%`,
                  background: planColor,
                }}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, color: "var(--muted)" }}>Piano</label>
            <select
              value={settings.plan}
              onChange={(e) => {
                const p = e.target.value as Settings["plan"];
                const q = p === "Start" ? 200 : p === "Pro" ? 1900 : 999999;
                const s = {
                  plan: p,
                  monthlyQuota: q,
                  billing: settings.billing,
                } as Settings;
                setSettings(s);
                fakeApi.updateSettings(s);
              }}
            >
              <option>Start</option>
              <option>Pro</option>
              <option>Elite</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}

function ClientsCard({
  clients,
  setClients,
}: {
  clients: Client[];
  setClients: (c: Client[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Client | null>(null);
  const [importPreview, setImportPreview] = useState<
    Omit<Client, "id">[] | null
  >(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [segments, setSegments] = useState<Segment[]>([]);

  const allTags = useMemo(
    () => Array.from(new Set(clients.flatMap((c) => c.tags))).sort(),
    [clients]
  );

  useEffect(() => {
    fakeApi.getSegments().then(setSegments);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return clients.filter((c) =>
      [c.name, c.phone, c.tags.join(",")].join(" ").toLowerCase().includes(q)
    );
  }, [clients, query]);

  function onSave(input: Omit<Client, "id">, id?: string) {
    if (id) {
      const updated = { ...input, id } as Client;
      fakeApi
        .updateClient(updated)
        .then(() =>
          setClients(clients.map((x) => (x.id === id ? updated : x)))
        );
    } else {
      fakeApi.addClient(input).then((c) => setClients([c, ...clients]));
    }
    setEditing(null);
  }

  function onDropFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const { ok, errors } = parseCSV(text);
      setImportPreview(ok);
      setImportErrors(errors);
    };
    reader.readAsText(file);
  }

  async function confirmImport() {
    if (!importPreview || importPreview.length === 0) return;
    const added = await fakeApi.addManyClients(importPreview);
setClients([...added, ...clients]);
    setImportPreview(null);
    setImportErrors([]);
    alert(`Importati ${added.length} clienti`);
  }

  async function createSegment() {
    const name = prompt("Nome segmento (es. VIP manicure)?");
    if (!name) return;
    const choose =
      prompt(
        `Tag da includere (separa con virgola)\nDisponibili: ${allTags.join(
          ", "
        )}`
      ) || "";
    const tags = choose
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const seg = await fakeApi.addSegment({ name, tags });
    setSegments((s) => [...s, seg]);
  }

  async function removeSegment(id: string) {
    if (!confirm("Eliminare segmento?")) return;
    await fakeApi.deleteSegment(id);
    setSegments((s) => s.filter((x) => x.id !== id));
  }

  return (
    <section className="card" style={{ padding: 16 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <strong>Clienti</strong>
          <span className="pill">{filtered.length}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Cerca nome, telefono, tag…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            className="btn btn-secondary"
            onClick={() =>
              setEditing({ id: "", name: "", phone: "", tags: [] })
            }
          >
            + Nuovo
          </button>
        </div>
      </div>

      {/* Import CSV */}
      <details className="card" style={{ padding: 12, marginBottom: 12 }}>
        <summary style={{ cursor: "pointer" }}>
          📥 Importa CSV (name,phone,tags,birthday)
        </summary>
        <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
          <div
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.[0])
                onDropFile(e.dataTransfer.files[0]);
            }}
            style={{
              border: "2px dashed var(--border)",
              borderRadius: 12,
              padding: 16,
              textAlign: "center",
            }}
          >
            Trascina qui il file .csv oppure
            <label
              style={{
                marginLeft: 6,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              carica
              <input
                type="file"
                accept=".csv"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onDropFile(f);
                }}
              />
            </label>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            Esempio:
            <pre
              className="card"
              style={{ padding: 8, whiteSpace: "pre-wrap" }}
            >{`name,phone,tags,birthday\nAnna,+39 333 111 2222,manicure;vip,1993-04-12\nMarco,3475556677,capelli,`}</pre>
          </div>
          {importPreview && (
            <div className="card" style={{ padding: 12 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>Anteprima import</strong> · pronti:{" "}
                  {importPreview.length}{" "}
                  {importErrors.length
                    ? `· errori: ${importErrors.length}`
                    : ""}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setImportPreview(null);
                      setImportErrors([]);
                    }}
                  >
                    Annulla
                  </button>
                  <button className="btn btn-primary" onClick={confirmImport}>
                    Importa
                  </button>
                </div>
              </div>
              {importErrors.length > 0 && (
                <details style={{ marginTop: 8 }}>
                  <summary style={{ cursor: "pointer" }}>Mostra errori</summary>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {importErrors.map((e, i) => (
                      <li key={i} style={{ color: "#ffb4bf" }}>
                        {e}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  marginTop: 8,
                  maxHeight: 160,
                  overflow: "auto",
                  display: "grid",
                  gap: 6,
                }}
              >
                {importPreview.map((c, i) => (
                  <li
                    key={i}
                    className="card"
                    style={{
                      padding: 8,
                      display: "grid",
                      gridTemplateColumns: "1fr auto",
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong>{c.name}</strong> · {c.phone}{" "}
                      {c.tags.length ? `· ${c.tags.join(", ")}` : ""}
                    </div>
                    <div style={{ color: "var(--muted)", fontSize: 12 }}>
                      {c.birthday || ""}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </details>

      {/* Segmenti salvati */}
      <details className="card" style={{ padding: 12, marginBottom: 12 }}>
        <summary style={{ cursor: "pointer" }}>🏷️ Segmenti salvati</summary>
        <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="btn btn-secondary" onClick={createSegment}>
              + Nuovo segmento
            </button>
            <span className="pill">Tag disponibili: {allTags.length}</span>
          </div>
          {segments.length === 0 ? (
            <div style={{ color: "var(--muted)" }}>
              Nessun segmento salvato.
            </div>
          ) : (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gap: 6,
              }}
            >
              {segments.map((s) => (
                <li
                  key={s.id}
                  className="card"
                  style={{
                    padding: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <div>
                    <strong>{s.name}</strong> ·{" "}
                    {s.tags.join(", ") || "(nessun tag)"}
                  </div>
                  <button
                    className="btn btn-danger"
                    onClick={() => removeSegment(s.id)}
                  >
                    Elimina
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>

      <div style={{ overflow: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Telefono</th>
              <th>Tag</th>
              <th style={{ width: 120 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>{c.phone}</td>
                <td>
                  {c.tags.length ? (
                    c.tags.map((t) => (
                      <span key={t} className="chip" style={{ marginRight: 6 }}>
                        {t}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: "var(--muted)" }}>—</span>
                  )}
                </td>
                <td style={{ textAlign: "right" }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setEditing(c)}
                    style={{ marginRight: 6 }}
                  >
                    Modifica
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={async () => {
                      if (!confirm("Eliminare?")) return;
                      await fakeApi.deleteClient(c.id);
                      setClients(clients.filter((x) => x.id !== c.id));
                    }}
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditClientModal
          initial={editing.id ? editing : undefined}
          onClose={() => setEditing(null)}
          onSave={onSave}
        />
      )}
    </section>
  );
}

function Composer({
  quotaLeft,
  clients,
  onSend,
}: {
  quotaLeft: number;
  clients: Client[];
  onSend: (sel: Client[], txt: string) => void;
}) {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [text, setText] = useState(
    "Ciao {{nome}}, ti ricordiamo l'appuntamento di domani alle {{ora}}. A presto! 💚"
  );
  const [templates, setTemplates] = useState<MsgTemplate[]>([]);
  const [tplId, setTplId] = useState<string | null>(null);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [selSegment, setSelSegment] = useState<string>("");
  const [tagFilter, setTagFilter] = useState<string[]>([]);

  const allTags = useMemo(
    () => Array.from(new Set(clients.flatMap((c) => c.tags))).sort(),
    [clients]
  );

  useEffect(() => {
    fakeApi.getTemplates().then(setTemplates);
    fakeApi.getSegments().then(setSegments);
  }, []);

  const selectedList = useMemo(
    () => clients.filter((c) => selected[c.id]),
    [selected, clients]
  );
  const sampleClient = selectedList[0] || clients[0];
  const rendered = sampleClient
    ? text
      .replace(/{{nome}}/g, sampleClient.name)
      .replace(/{{ora}}/g, "15:00")
  : text;

  function applySegment(id: string) {
    setSelSegment(id);
    const seg = segments.find((s) => s.id === id);
    if (!seg) {
      setSelected({});
      return;
    }
    const next: Record<string, boolean> = {};
    clients.forEach((c) => {
      if (seg.tags.every((t) => c.tags.includes(t))) next[c.id] = true;
    });
    setSelected(next);
  }

  function toggleTag(tag: string) {
    setTagFilter((prev) => {
      const has = prev.includes(tag);
      const next = has ? prev.filter((t) => t !== tag) : [...prev, tag];
      const sel: Record<string, boolean> = {};
      clients.forEach((c) => {
        if (next.length === 0 || next.every((t) => c.tags.includes(t)))
          sel[c.id] = true;
      });
      setSelected(sel);
      setSelSegment("");
      return next;
    });
  }

  function chooseTemplate(id: string) {
    setTplId(id);
    const t = templates.find((x) => x.id === id);
    if (t) setText(t.text);
  }

  async function saveTemplate() {
    const name = prompt("Nome template?");
    if (!name) return;
    const tpl = await fakeApi.addTemplate({ name, text });
    setTemplates((list) => [tpl, ...list]);
    setTplId(tpl.id);
  }

  async function deleteTemplate() {
    if (!tplId) return;
    const t = templates.find((x) => x.id === tplId);
    if (!t) return;
    if (!confirm(`Eliminare template "${t.name}"?`)) return;
    await fakeApi.deleteTemplate(t.id);
    setTemplates((list) => list.filter((x) => x.id !== t.id));
    setTplId(null);
  }

  return (
    <section className="card" style={{ padding: 16 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <strong>Broadcast</strong>
        <span className="pill">
          Selezionati: {selectedList.length} · Rimasti: {quotaLeft}
        </span>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {/* Selettori rapido */}
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select
              onChange={(e) => {
                const v = e.target.value;
                const next: Record<string, boolean> = {};
                if (v === "all") clients.forEach((c) => (next[c.id] = true));
                if (v === "none") clients.forEach((c) => (next[c.id] = false));
                setSelected(next);
                setSelSegment("");
                setTagFilter([]);
              }}
            >
              <option value="none">Nessuno</option>
              <option value="all">Tutti i clienti</option>
            </select>
            <select
              value={selSegment}
              onChange={(e) => applySegment(e.target.value)}
            >
              <option value="">— Segmento —</option>
              {segments.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          {/* Tag filter */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {allTags.map((t) => (
              <button
                key={t}
                className="chip"
                onClick={() => toggleTag(t)}
                style={{
                  borderColor: tagFilter.includes(t)
                    ? "var(--accent)"
                    : "var(--border)",
                  boxShadow: tagFilter.includes(t)
                    ? "0 0 0 2px rgba(37,211,102,.3)"
                    : "none",
                }}
              >
                {t}
              </button>
            ))}
            {allTags.length === 0 && (
              <span style={{ color: "var(--muted)" }}>
                Nessun tag ancora. Aggiungili ai clienti.
              </span>
            )}
          </div>
        </div>

        {/* Template messaggi */}
        <div className="card" style={{ padding: 12, display: "grid", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select
              value={tplId || ""}
              onChange={(e) => chooseTemplate(e.target.value)}
            >
              <option value="">— Template —</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button className="btn btn-secondary" onClick={saveTemplate}>
              + Salva come template
            </button>
            <button
              className="btn btn-danger"
              onClick={deleteTemplate}
              disabled={!tplId}
            >
              Elimina
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            placeholder="Scrivi il tuo messaggio…"
          />
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            Variabili: {"{{nome}}"}, {"{{ora}}"}
          </div>
        </div>

        {/* Anteprima chat */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            Anteprima chat
          </div>
          <div className="phone">
            <div className="screen">
              <div className="header">
                Chat con {sampleClient ? sampleClient.name : "Cliente"}
              </div>
              <div className="chat">
                <div className="bubble you">Ciao! 😊 Come posso aiutarti?</div>
                <div className="bubble me">
                  {rendered || "(Il tuo messaggio qui)"}
                </div>
                <div className="bubble you">Perfetto, a domani! ✨</div>
              </div>
            </div>
          </div>
        </div>

        <button
          className="btn btn-primary"
          disabled={!selectedList.length || quotaLeft <= 0}
          onClick={() => {
            onSend(selectedList, "[TEMPLATE] " + rendered);
            alert("Messaggio messo in coda (mock). Vedi registro attività.");
          }}
        >
          Invia ora
        </button>
      </div>
    </section>
  );
}

function ActivityCard({ messages }: { messages: MessageLog[] }) {
  return (
    <section className="card" style={{ padding: 16 }}>
      <strong>Registro attività</strong>
      {messages.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>
          Nessun messaggio ancora. Invia un broadcast di prova.
        </p>
      ) : (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            marginTop: 12,
            display: "grid",
            gap: 8,
            maxHeight: 260,
            overflow: "auto",
          }}
        >
          {messages.map((m) => (
            <li
              key={m.id}
              className="card"
              style={{
                padding: 10,
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>→ {m.to}</div>
                <div style={{ opacity: 0.9 }}>{m.text}</div>
              </div>
              <div style={{ color: "var(--muted)", fontSize: 12 }}>
                {new Date(m.at).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function NewClientFAB({ onCreate }: { onCreate: (c: Client) => void }) {
  return (
    <button
      className="btn btn-primary fab"
      title="Nuovo cliente"
      onClick={() => {
        const name = prompt("Nome cliente?");
        if (!name) return;
        const phone = prompt("Telefono?");
        if (!phone) return;
        const norm = normalizePhone(phone);
        if (!norm) {
          alert("Numero non valido");
          return;
        }
        onCreate({ id: uid(), name, phone: norm, tags: [] });
      }}
    >
      + Nuovo cliente
    </button>
  );
}

function EditClientModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Client;
  onClose: () => void;
  onSave: (i: Omit<Client, "id">, id?: string) => void;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [phone, setPhone] = useState(initial?.phone || "");
  const [tags, setTags] = useState((initial?.tags || []).join(", "));
  const [birthday, setBirthday] = useState(initial?.birthday || "");

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.5)",
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
    >
      <div
        className="card"
        style={{ width: 520, maxWidth: "96vw", padding: 16 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <strong>{initial ? "Modifica cliente" : "Nuovo cliente"}</strong>
          <button className="btn btn-secondary" onClick={onClose}>
            Chiudi
          </button>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <label>Nome*</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label>Telefono*</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+39 …"
            />
          </div>
          <div>
            <label>Tag (virgola)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="vip, manicure"
            />
          </div>
          <div>
            <label>Compleanno</label>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            marginTop: 12,
          }}
        >
          <button className="btn btn-secondary" onClick={onClose}>
            Annulla
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              const norm = normalizePhone(phone);
              if (!norm) {
                alert("Numero non valido");
                return;
              }
              onSave(
                {
                  name,
                  phone: norm,
                  tags: tags
                    .split(/,|;/)
                    .map((t) => t.trim())
                    .filter(Boolean),
                  birthday,
                },
                initial?.id
              );
            }}
          >
            Salva
          </button>
        </div>
      </div>
    </div>
  );
}
