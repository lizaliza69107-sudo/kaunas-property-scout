import { useEffect, useMemo, useState } from "react";

type Priority = "High" | "Medium" | "Low";
type CStatus = "Not contacted" | "Contacted" | "Responded" | "Meeting scheduled" | "Partner";
type NetBroker = {
  id: string;
  name: string;
  agency: string;
  phone: string;
  url: string;
  priority: Priority;
  status: CStatus;
  lastContact: string;
  nextFollowUp: string;
  notes: string;
  listings: string;
  districts: string;
};
type Slot = {
  location?: string;
  floor?: string;
  broker?: string;
  phone?: string;
  focus?: boolean;
  url: string;
  district: string;
  asking: string;
  area: string;
  renovation: string;
  target: string;
  offer: string;
  rationale: string;
};

const PRIORITIES: Priority[] = ["High", "Medium", "Low"];
const CSTATUSES: CStatus[] = [
  "Not contacted",
  "Contacted",
  "Responded",
  "Meeting scheduled",
  "Partner",
];
const RAW: [string, string, string, string][] = [
  ["Demo Broker 01", "Demo Realty", "+370 000 00101", "https://example.com/demo-brokers/01"],
  ["Demo Broker 02", "Sample Homes", "+370 000 00102", "https://example.com/demo-brokers/02"],
  ["Demo Broker 03", "Fictional Estates", "+370 000 00103", "https://example.com/demo-brokers/03"],
  ["Demo Broker 04", "Demo Realty", "+370 000 00104", "https://example.com/demo-brokers/04"],
  ["Demo Broker 05", "Sample Homes", "+370 000 00105", "https://example.com/demo-brokers/05"],
  ["Demo Broker 06", "Fictional Estates", "+370 000 00106", "https://example.com/demo-brokers/06"],
  ["Demo Broker 07", "Demo Realty", "+370 000 00107", "https://example.com/demo-brokers/07"],
  ["Demo Broker 08", "Sample Homes", "+370 000 00108", "https://example.com/demo-brokers/08"],
  ["Demo Broker 09", "Fictional Estates", "+370 000 00109", "https://example.com/demo-brokers/09"],
  ["Demo Broker 10", "Demo Realty", "+370 000 00110", "https://example.com/demo-brokers/10"],
  ["Demo Broker 11", "Sample Homes", "+370 000 00111", "https://example.com/demo-brokers/11"],
  ["Demo Broker 12", "Fictional Estates", "+370 000 00112", "https://example.com/demo-brokers/12"],
  ["Demo Broker 13", "Demo Realty", "+370 000 00113", "https://example.com/demo-brokers/13"],
  ["Demo Broker 14", "Sample Homes", "+370 000 00114", "https://example.com/demo-brokers/14"],
  ["Demo Broker 15", "Fictional Estates", "+370 000 00115", "https://example.com/demo-brokers/15"],
];
const INIT: NetBroker[] = RAW.map(([name, agency, phone, url], i) => ({
  id: "nb" + (i + 1),
  name,
  agency,
  phone,
  url,
  priority: "Medium",
  status: "Not contacted",
  lastContact: "",
  nextFollowUp: "",
  notes: "",
  listings: "",
  districts: "",
}));
const SEED_SLOTS: Slot[] = [
  {
    location: "Kaunas, Šilainiai, Demo Avenue 12",
    url: "https://example.com/acquisition/demo-1",
    district: "Šilainiai",
    asking: "118000",
    area: "38",
    floor: "6/9",
    broker: "Demo Broker 06, Demo Realty",
    phone: "+370 000 00106",
    renovation: "",
    target: "",
    offer: "106000",
    rationale:
      "Fictional scenario: review the asking price against demo comparables and inspect condition before negotiating.",
  },
  {
    location: "Kaunas, Aukštieji Šančiai, Sample Street 4",
    url: "https://example.com/acquisition/demo-2",
    district: "Aukštieji Šančiai",
    asking: "79000",
    area: "30",
    floor: "4/9",
    broker: "Demo Broker 09, Sample Homes",
    phone: "+370 000 00109",
    renovation: "",
    target: "",
    offer: "71000",
    focus: true,
    rationale:
      "Fictional renovation scenario: estimate cosmetic improvement costs and compare with other demo properties.",
  },
  {
    location: "Kaunas, Petrašiūnai, Example Boulevard 8",
    url: "https://example.com/acquisition/demo-3",
    district: "Petrašiūnai",
    asking: "52000",
    area: "25",
    floor: "3/5",
    broker: "Demo Broker 12, Fictional Estates",
    phone: "+370 000 00112",
    renovation: "",
    target: "",
    offer: "48000",
    rationale:
      "Fictional scenario: lower acquisition price with limited renovation upside because the demo apartment is already refurbished.",
  },
];
const eu = (n: number) => (n ? "€" + Math.round(n).toLocaleString("en-US") : "—");
const ppmOf = (s: Slot) => (Number(s.area) > 0 ? Number(s.asking) / Number(s.area) : 0);
const discOf = (s: Slot) =>
  Number(s.asking) > 0 && Number(s.offer) > 0
    ? ((Number(s.asking) - Number(s.offer)) / Number(s.asking)) * 100
    : 0;
const EMPTY_SLOT: Slot = {
  url: "",
  district: "",
  asking: "",
  area: "",
  renovation: "",
  target: "",
  offer: "",
  rationale: "",
};

function useLocal<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const r = localStorage.getItem(key);
    if (r) {
      try {
        setV(JSON.parse(r) as T);
      } catch {
        /* ignore */
      }
    }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(v));
  }, [key, v, ready]);
  return [v, setV] as const;
}

const input =
  "w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring";
const th =
  "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap cursor-pointer select-none";
const td = "px-3 py-2 text-sm align-top";
const NV = <span className="text-xs text-muted-foreground">Not verified</span>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 max-w-full rounded-lg border border-border bg-card p-5">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const LT = `Laba diena,

esame investuotojai, ieškantys butų Kaune, tinkamų renovacijai. Galime greitai peržiūrėti pilnus pasiūlymus ir siekiame pateikti pirminį sprendimą per 24 valandas nuo visos reikalingos informacijos gavimo.

Jei turite tinkamų objektų (dabar ar ateityje), būtume dėkingi, jei pasidalintumėte. Komisinio atlygio sąlygos aptariamos ir įforminamos rašytiniu susitarimu.

Pagarbiai,
[Vardas Pavardė]
[Telefonas]`;
const EN = `Hello,

We are investors looking for apartments in Kaunas that are suitable for renovation. We can review complete offers quickly and aim to provide an initial decision within 24 hours of receiving the necessary information.

If you have suitable properties, now or in the future, we would appreciate you sharing them with us. Commission arrangements are subject to a written agreement.

Kind regards,
[Name Surname]
[Phone]`;

export function BrokerNetwork() {
  const [list, setList] = useLocal<NetBroker[]>("kpt-demo-network-v1", INIT);
  const [slots, setSlots] = useLocal<Slot[]>("kpt-demo-acq-slots-v1", SEED_SLOTS);
  const [verified, setVerified] = useLocal<string[]>("kpt-demo-network-verified-v1", []);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: keyof NetBroker; asc: boolean }>({ k: "name", asc: true });
  const [copied, setCopied] = useState("");

  const upd = (id: string, f: Partial<NetBroker>) =>
    setList(list.map((b) => (b.id === id ? { ...b, ...f } : b)));
  const updSlot = (i: number, f: Partial<Slot>) =>
    setSlots(slots.map((s, j) => (j === i ? { ...s, ...f } : s)));
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    const f = list.filter((b) =>
      [b.name, b.agency, b.phone, b.districts, b.status, b.priority, b.notes]
        .join(" ")
        .toLowerCase()
        .includes(t),
    );
    return [...f].sort(
      (a, b) => String(a[sort.k]).localeCompare(String(b[sort.k]), "lt") * (sort.asc ? 1 : -1),
    );
  }, [list, q, sort]);
  const sortBy = (k: keyof NetBroker) => setSort((s) => ({ k, asc: s.k === k ? !s.asc : true }));
  const arrow = (k: keyof NetBroker) => (sort.k === k ? (sort.asc ? " ▲" : " ▼") : "");

  const contacted = list.filter((b) => b.status !== "Not contacted").length;
  const responded = list.filter((b) =>
    ["Responded", "Meeting scheduled", "Partner"].includes(b.status),
  ).length;
  const [cmpSort, setCmpSort] = useState<"ppm" | "asking" | "disc">("ppm");
  const cmp = [...slots.map((s, i) => ({ s, i }))].sort((a, b) =>
    cmpSort === "ppm"
      ? ppmOf(a.s) - ppmOf(b.s)
      : cmpSort === "asking"
        ? Number(a.s.asking) - Number(b.s.asking)
        : discOf(b.s) - discOf(a.s),
  );
  const qualified = slots.filter((s) => s.url && Number(s.asking) > 0 && Number(s.area) > 0).length;
  const copy = (k: string, t: string) => {
    void navigator.clipboard.writeText(t);
    setCopied(k);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <div className="space-y-6">
      <p className="rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
        Browser-local portfolio demo: all seeded records are fictional, and edits are saved only in
        this browser on this device. This is not a shared cloud CRM.
      </p>

      <Section title="Broker Network">
        <p className="mb-3 text-sm font-medium text-amber-700">
          Fictional demo contacts — not real brokers, agencies or phone numbers
        </p>
        <input
          className={input + " mb-3 max-w-sm"}
          placeholder="Search name, agency, district, status…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1400px] border-collapse">
            <thead className="border-b border-border">
              <tr>
                <th className={th} onClick={() => sortBy("name")}>
                  Name{arrow("name")}
                </th>
                <th className={th} onClick={() => sortBy("agency")}>
                  Agency{arrow("agency")}
                </th>
                <th className={th}>Phone</th>
                <th className={th}>Source</th>
                <th className={th}>Email</th>
                <th className={th} onClick={() => sortBy("priority")}>
                  Priority{arrow("priority")}
                </th>
                <th className={th} onClick={() => sortBy("status")}>
                  Contact status{arrow("status")}
                </th>
                <th className={th} onClick={() => sortBy("lastContact")}>
                  Last contact{arrow("lastContact")}
                </th>
                <th className={th} onClick={() => sortBy("nextFollowUp")}>
                  Next follow-up{arrow("nextFollowUp")}
                </th>
                <th className={th}>Active listings (verified)</th>
                <th className={th}>Preferred districts</th>
                <th className={th}>Notes</th>
                <th className={th}>Verified</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-b border-border">
                  <td className={td + " whitespace-nowrap font-medium"}>{b.name}</td>
                  <td className={td + " whitespace-nowrap"}>{b.agency}</td>
                  <td className={td + " whitespace-nowrap"}>{b.phone}</td>
                  <td className={td}>
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      Profile
                    </a>
                  </td>
                  <td className={td}>{NV}</td>
                  <td className={td}>
                    <select
                      className={input}
                      value={b.priority}
                      onChange={(e) => upd(b.id, { priority: e.target.value as Priority })}
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </td>
                  <td className={td}>
                    <select
                      className={input}
                      value={b.status}
                      onChange={(e) => upd(b.id, { status: e.target.value as CStatus })}
                    >
                      {CSTATUSES.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </td>
                  <td className={td}>
                    <input
                      type="date"
                      className={input}
                      value={b.lastContact}
                      onChange={(e) => upd(b.id, { lastContact: e.target.value })}
                    />
                  </td>
                  <td className={td}>
                    <input
                      type="date"
                      className={input}
                      value={b.nextFollowUp}
                      onChange={(e) => upd(b.id, { nextFollowUp: e.target.value })}
                    />
                  </td>
                  <td className={td}>
                    <input
                      type="number"
                      min={0}
                      className={input + " w-24"}
                      placeholder="Not verified"
                      value={b.listings}
                      onChange={(e) => upd(b.id, { listings: e.target.value })}
                    />
                  </td>
                  <td className={td}>
                    <input
                      className={input}
                      placeholder="Not verified"
                      value={b.districts}
                      onChange={(e) => upd(b.id, { districts: e.target.value })}
                    />
                  </td>
                  <td className={td}>
                    <input
                      className={input + " min-w-48"}
                      value={b.notes}
                      onChange={(e) => upd(b.id, { notes: e.target.value })}
                    />
                  </td>
                  <td className={td + " text-center"}>
                    <input
                      type="checkbox"
                      aria-label={`Verified ${b.name}`}
                      checked={verified.includes(b.id)}
                      onChange={(e) =>
                        setVerified(
                          e.target.checked
                            ? [...verified, b.id]
                            : verified.filter((x) => x !== b.id),
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          All seeded names, agencies, phone numbers and profile links are fictional. The
          verification checkbox demonstrates the CRM workflow only.
        </p>
      </Section>

      <Section title="Acquisition Analysis">
        <p className="mb-3 text-xs text-muted-foreground">
          All acquisition properties, brokers, prices, links and negotiation notes are fictional
          demonstration data. No real listings or broker responses are represented.
        </p>
        <div className="mb-2 flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">Sort comparison by</span>
          <select
            className={input + " w-auto"}
            value={cmpSort}
            onChange={(e) => setCmpSort(e.target.value as "ppm" | "asking" | "disc")}
          >
            <option value="ppm">€/m² (low → high)</option>
            <option value="asking">Asking price (low → high)</option>
            <option value="disc">Offer discount (high → low)</option>
          </select>
        </div>
        <div className="mb-4 overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse">
            <thead className="border-b border-border">
              <tr>
                {[
                  "Location",
                  "Floor",
                  "Asking",
                  "Area",
                  "€/m²",
                  "Opening offer",
                  "Discount",
                  "Broker",
                  "Status",
                  "Source",
                ].map((h) => (
                  <th key={h} className={th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cmp.map(({ s, i }) => (
                <tr key={i} className={"border-b border-border " + (s.focus ? "bg-primary/5" : "")}>
                  <td className={td}>
                    {s.location || `Slot ${i + 1}`}
                    {s.focus && (
                      <div className="mt-1 inline-block rounded bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
                        Investigate first — renovation strategy (not a confirmed deal)
                      </div>
                    )}
                  </td>
                  <td className={td}>{s.floor || "—"}</td>
                  <td className={td}>{eu(Number(s.asking))}</td>
                  <td className={td}>{s.area ? s.area + " m²" : "—"}</td>
                  <td className={td + " font-semibold"}>{eu(ppmOf(s))}</td>
                  <td className={td}>{eu(Number(s.offer))}</td>
                  <td className={td}>{discOf(s) ? discOf(s).toFixed(1) + "%" : "—"}</td>
                  <td className={td}>
                    {s.broker || "—"}
                    {s.phone && <div className="text-xs text-muted-foreground">{s.phone}</div>}
                  </td>
                  <td className={td + " text-xs text-amber-700"}>
                    Fictional demo listing — not a real property
                  </td>
                  <td className={td}>
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        {s.url.replace("https://", "")}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {slots.map((s, i) => {
            const ppm = Number(s.area) > 0 ? Number(s.asking) / Number(s.area) : 0;
            const f = (k: keyof Slot, label: string, type = "text") => (
              <label className="text-xs">
                {label}
                <input
                  type={type}
                  className={input}
                  value={String(s[k] ?? "")}
                  onChange={(e) => updSlot(i, { [k]: e.target.value })}
                />
              </label>
            );
            return (
              <div
                key={i}
                className={
                  "space-y-2 rounded-md border p-3 " +
                  (s.focus ? "border-primary bg-primary/5" : "border-border")
                }
              >
                <div className="text-sm font-semibold">
                  {s.location || `Research slot ${i + 1}`}
                </div>
                <div className="text-xs text-amber-700">
                  Fictional demo listing — not a real property
                </div>
                {s.broker && (
                  <div className="text-xs text-muted-foreground">
                    Floor {s.floor} · {s.broker} · {s.phone}
                  </div>
                )}
                {f("url", "Listing URL", "url")}
                {f("district", "District")}
                {f("asking", "Asking price (€)", "number")}
                {f("area", "Area (m²)", "number")}
                <div className="text-xs">
                  Price per m²:{" "}
                  <span className="font-semibold">
                    {ppm ? "€" + Math.round(ppm).toLocaleString("en-US") : "—"}
                  </span>{" "}
                  · Offer discount:{" "}
                  <span className="font-semibold">
                    {discOf(s) ? discOf(s).toFixed(1) + "%" : "—"}
                  </span>
                </div>
                {f("renovation", "Estimated renovation cost (€)", "number")}
                {f("target", "Target purchase price (€)", "number")}
                {f("offer", "Opening offer (€)", "number")}
                <label className="text-xs">
                  Negotiation rationale
                  <textarea
                    rows={3}
                    className={input}
                    value={s.rationale}
                    onChange={(e) => updSlot(i, { rationale: e.target.value })}
                  />
                </label>
                <button
                  type="button"
                  className="rounded-md border border-input px-3 py-1.5 text-xs hover:bg-muted"
                  onClick={() => updSlot(i, EMPTY_SLOT)}
                >
                  Clear slot
                </button>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Broker Outreach Templates">
        <p className="mb-3 text-xs text-muted-foreground">
          Fictional outreach templates for demonstrating the workflow. No messages are sent;
          commission terms require a written agreement.
        </p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {(
            [
              ["Lithuanian", LT],
              ["English", EN],
            ] as [string, string][]
          ).map(([k, t]) => (
            <div key={k} className="rounded-md border border-border p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">{k}</span>
                <button
                  type="button"
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                  onClick={() => copy(k, t)}
                >
                  {copied === k ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-muted-foreground">{t}</pre>
            </div>
          ))}
        </div>
      </Section>

      <Section title="First 30 Days">
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["Demo contacts checked", `${verified.length} / ${list.length}`],
            ["Qualified demo opportunities", String(qualified)],
            [
              "Demo response rate",
              contacted ? Math.round((responded / contacted) * 100) + "%" : "—",
            ],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg border border-border p-4">
              <div className="text-xs text-muted-foreground">{l}</div>
              <div className="text-2xl font-semibold">{v}</div>
            </div>
          ))}
        </div>
        <ol className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Week 1", "Review 15 fictional broker records and shortlist 5 priority contacts."],
            ["Week 2", "Prepare demo outreach and log fictional responses."],
            ["Week 3", "Analyse demo listings and arrange fictional viewings."],
            ["Week 4", "Review demo offers, follow up and evaluate the workflow."],
          ].map(([w, t]) => (
            <li key={w} className="rounded-md border border-primary/40 bg-primary/5 p-3">
              <div className="font-semibold">{w}</div>
              <div className="text-muted-foreground">{t}</div>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted-foreground">
          Response rate = brokers who responded, scheduled a meeting or became partners ÷ brokers
          contacted. Qualified opportunity = slot with URL, asking price and area.
        </p>
      </Section>
    </div>
  );
}
