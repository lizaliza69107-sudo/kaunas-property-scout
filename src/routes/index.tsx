import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { BrokerNetwork } from "@/components/BrokerNetwork";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Kaunas Property Tracker" }] }),
  component: Index,
});

type Status = "New" | "Contacted" | "Viewing" | "Offer" | "Closed" | "Rejected";
type Property = {
  id: string;
  address: string;
  district: string;
  price: number;
  size: number;
  source: string;
  date: string;
  status: Status;
  url?: string;
  renovation?: number;
  resale?: number;
  rooms?: number;
  floor?: string;
  year?: number;
  building?: string;
  heating?: string;
  condition?: string;
  note?: string;
  demo?: boolean;
};
type Outreach = "Not contacted" | "Contacted" | "Partner";
type Broker = {
  id: string;
  name: string;
  agency: string;
  phone: string;
  lastContact: string;
  nextFollowUp: string;
  districts?: string;
  email?: string;
  url?: string;
  status?: Outreach;
  demo?: boolean;
};

const STATUSES: Status[] = ["New", "Contacted", "Viewing", "Offer", "Closed", "Rejected"];
const DISTRICTS = [
  "Centras",
  "Žaliakalnis",
  "Šilainiai",
  "Dainava",
  "Eiguliai",
  "Aleksotas",
  "Vilijampolė",
  "Petrašiūnai",
];

const SAMPLE_PROPS: Property[] = [
  {
    id: "demo-property-1",
    demo: true,
    address: "Demo Avenue 12, Kaunas",
    district: "Dainava",
    price: 68500,
    size: 34.2,
    rooms: 1,
    floor: "2/5",
    year: 1972,
    building: "Brick",
    heating: "Central",
    condition: "Furnished / fitted",
    source: "Portal alert",
    url: "https://example.com/demo-listing-1",
    date: "2026-01-15",
    status: "New",
    renovation: 12000,
    resale: 95000,
  },
  {
    id: "demo-property-2",
    demo: true,
    address: "Sample Street 4, Kaunas",
    district: "Petrašiūnai",
    price: 44000,
    size: 24,
    rooms: 1,
    floor: "1/5",
    year: 1978,
    building: "Brick",
    heating: "Central",
    condition: "Unfurnished / unfinished",
    source: "Manual",
    url: "https://example.com/demo-listing-2",
    date: "2026-01-16",
    status: "New",
  },
  {
    id: "demo-property-3",
    demo: true,
    address: "Example Boulevard 8, Kaunas",
    district: "Šilainiai",
    price: 92000,
    size: 40,
    rooms: 2,
    floor: "5/5",
    year: 1989,
    condition: "Furnished / fitted",
    note: "Fictional illustration of a price reduction.",
    source: "Broker email",
    url: "https://example.com/demo-listing-3",
    date: "2026-01-17",
    status: "New",
  },
];
// Idempotent: adds missing fictional demo properties without duplicating user records.
const migrateProps = (list: Property[]) => {
  const kept = list.filter((p) => !["s1", "s2", "s3"].includes(p.id));
  const missing = SAMPLE_PROPS.filter((r) => !kept.some((p) => p.id === r.id || p.url === r.url));
  return [...missing, ...kept];
};
const SAMPLE_BENCH: Record<string, number> = {
  Centras: 2800,
  Žaliakalnis: 2400,
  Šilainiai: 2300,
  Dainava: 2400,
  Eiguliai: 2100,
  Aleksotas: 2000,
  Vilijampolė: 1900,
  Petrašiūnai: 1800,
};
const OUTREACH: Outreach[] = ["Not contacted", "Contacted", "Partner"];
const SAMPLE_BROKERS: Broker[] = [
  {
    id: "demo-broker-1",
    name: "Demo Broker 01",
    agency: "Demo Realty",
    phone: "+370 000 00001",
    lastContact: "",
    nextFollowUp: "",
    districts: "Centras, Žaliakalnis",
    url: "https://example.com/demo-brokers/01",
    status: "Not contacted",
    demo: true,
  },
  {
    id: "demo-broker-2",
    name: "Demo Broker 02",
    agency: "Demo Realty",
    phone: "+370 000 00002",
    lastContact: "",
    nextFollowUp: "",
    districts: "Šilainiai",
    url: "https://example.com/demo-brokers/02",
    status: "Not contacted",
    demo: true,
  },
  {
    id: "demo-broker-3",
    name: "Demo Broker 03",
    agency: "Sample Homes",
    phone: "+370 000 00003",
    lastContact: "",
    nextFollowUp: "",
    districts: "Dainava",
    status: "Not contacted",
    demo: true,
  },
  {
    id: "demo-broker-4",
    name: "Demo Broker 04",
    agency: "Sample Homes",
    phone: "+370 000 00004",
    lastContact: "",
    nextFollowUp: "",
    districts: "Eiguliai",
    status: "Not contacted",
    demo: true,
  },
  {
    id: "demo-broker-5",
    name: "Demo Broker 05",
    agency: "Fictional Estates",
    phone: "+370 000 00005",
    lastContact: "",
    nextFollowUp: "",
    districts: "Petrašiūnai",
    status: "Not contacted",
    demo: true,
  },
];
// Idempotent: adds missing fictional demo contacts without duplicating user records.
const migrateBrokers = (list: Broker[]) => {
  const kept = list.filter(
    (b) => b.id !== "b1" && !/example realty/i.test(b.agency) && !/^\[SAMPLE\]/i.test(b.name),
  );
  const missing = SAMPLE_BROKERS.filter(
    (r) => !kept.some((b) => b.name === r.name || b.id === r.id),
  );
  return [...missing, ...kept];
};

function useStored<T>(key: string, init: T, migrate?: (v: T) => T) {
  const [v, setV] = useState<T>(init);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as T;
        setV(migrate ? migrate(parsed) : parsed);
      } catch {
        /* ignore */
      }
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(v));
  }, [key, v, ready]);
  return [v, setV] as const;
}

const eur = (n: number) => "€" + Math.round(n).toLocaleString("en-US");
const ppm = (p: Property) => (p.size > 0 ? p.price / p.size : 0);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const input =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring";
const btn =
  "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90";
const btnGhost = "rounded-md border border-input px-3 py-1.5 text-xs hover:bg-muted";
const th =
  "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap";
const td = "px-3 py-2 text-sm whitespace-nowrap";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 max-w-full rounded-lg border border-border bg-card p-5">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const emptyProp = {
  address: "",
  district: "Centras",
  price: "",
  size: "",
  source: "Manual",
  date: new Date().toISOString().slice(0, 10),
  status: "New" as Status,
  url: "",
  renovation: "",
  resale: "",
};

function Index() {
  const [view, setView] = useState<"Dashboard" | "Broker Network">("Dashboard");
  const [props, setProps] = useStored<Property[]>(
    "kpt-demo-properties-v1",
    SAMPLE_PROPS,
    migrateProps,
  );
  const [bench, setBench] = useStored<Record<string, number>>(
    "kpt-demo-benchmarks-v1",
    SAMPLE_BENCH,
  );
  const [brokers, setBrokers] = useStored<Broker[]>(
    "kpt-demo-brokers-v1",
    SAMPLE_BROKERS,
    migrateBrokers,
  );
  const [form, setForm] = useState(emptyProp);
  const [editId, setEditId] = useState<string | null>(null);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [bForm, setBForm] = useState({
    name: "",
    agency: "",
    phone: "",
    lastContact: "",
    nextFollowUp: "",
    districts: "",
    email: "",
    url: "",
    status: "Not contacted" as Outreach,
  });
  const [bEditId, setBEditId] = useState<string | null>(null);

  const isDeal = (p: Property) => {
    const b = bench[p.district] ?? 0;
    return b > 0 && ppm(p) <= b * 0.85;
  };
  const shown = onlyDeals ? props.filter(isDeal) : props;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const {
      url: _u,
      renovation: _r,
      resale: _s,
      ...prev
    } = props.find((x) => x.id === editId) ?? ({} as Partial<Property>);
    const p: Property = {
      ...prev,
      id: editId ?? uid(),
      address: form.address.trim(),
      district: form.district,
      price: Number(form.price),
      size: Number(form.size),
      source: form.source,
      date: form.date,
      status: form.status,
      ...(form.url.trim() ? { url: form.url.trim() } : {}),
      ...(Number(form.renovation) > 0 ? { renovation: Number(form.renovation) } : {}),
      ...(Number(form.resale) > 0 ? { resale: Number(form.resale) } : {}),
    };
    if (!p.address || !(p.price > 0) || !(p.size > 0)) return;
    setProps(editId ? props.map((x) => (x.id === editId ? p : x)) : [p, ...props]);
    setForm(emptyProp);
    setEditId(null);
  };
  const edit = (p: Property) => {
    setEditId(p.id);
    setForm({
      address: p.address,
      district: p.district,
      source: p.source,
      date: p.date,
      status: p.status,
      price: String(p.price),
      size: String(p.size),
      url: p.url ?? "",
      renovation: p.renovation ? String(p.renovation) : "",
      resale: p.resale ? String(p.resale) : "",
    });
  };
  const del = (id: string) => {
    if (confirm("Delete this property?")) setProps(props.filter((x) => x.id !== id));
  };

  const submitBroker = (e: FormEvent) => {
    e.preventDefault();
    if (!bForm.name.trim()) return;
    const { url: bu, status: bs, ...bRest } = bForm;
    const b: Broker = {
      id: bEditId ?? uid(),
      ...bRest,
      status: bs ?? "Not contacted",
      ...(bu.trim() ? { url: bu.trim() } : {}),
    };
    setBrokers(bEditId ? brokers.map((x) => (x.id === bEditId ? b : x)) : [b, ...brokers]);
    setBForm({
      name: "",
      agency: "",
      phone: "",
      lastContact: "",
      nextFollowUp: "",
      districts: "",
      email: "",
      url: "",
      status: "Not contacted",
    });
    setBEditId(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4">
          <div className="h-3 w-3 rounded-full bg-primary" />
          <h1 className="text-xl font-semibold">Kaunas Property Tracker</h1>
          <nav className="ml-4 flex gap-1 text-sm">
            {(["Dashboard", "Broker Network"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={
                  "rounded-md px-3 py-1.5 " +
                  (view === v
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-muted")
                }
              >
                {v}
              </button>
            ))}
          </nav>
          <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
            Portfolio demo · fictional data saved in this browser
          </span>
        </div>
      </header>
      {view === "Broker Network" ? (
        <main className="mx-auto max-w-7xl px-4 py-6">
          <BrokerNetwork />
        </main>
      ) : (
        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ["Properties", props.length],
              ["Investment flags", props.filter(isDeal).length],
              ["Brokers", brokers.length],
            ].map(([l, v]) => (
              <div key={l} className="rounded-lg border border-border p-4">
                <div className="text-xs text-muted-foreground">{l}</div>
                <div className="text-2xl font-semibold">{v}</div>
              </div>
            ))}
          </div>

          <Section title={editId ? "Edit Property" : "Add Property"}>
            <form
              onSubmit={submit}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <label className="text-xs">
                Address
                <input
                  required
                  className={input}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </label>
              <label className="text-xs">
                District
                <select
                  className={input}
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                >
                  {DISTRICTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                Price (€)
                <input
                  required
                  type="number"
                  min="1"
                  className={input}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Size (m²)
                <input
                  required
                  type="number"
                  min="1"
                  step="0.1"
                  className={input}
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Source
                <select
                  className={input}
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                >
                  {["Manual", "Facebook", "Portal alert", "Broker email"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                Date
                <input
                  type="date"
                  className={input}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Status
                <select
                  className={input}
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                Listing URL (optional)
                <input
                  type="url"
                  className={input}
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Renovation Cost € (optional)
                <input
                  type="number"
                  min="0"
                  className={input}
                  value={form.renovation}
                  onChange={(e) => setForm({ ...form, renovation: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Estimated Resale Price € (optional)
                <input
                  type="number"
                  min="0"
                  className={input}
                  value={form.resale}
                  onChange={(e) => setForm({ ...form, resale: e.target.value })}
                />
              </label>
              <div className="flex items-end gap-2">
                <button className={btn}>{editId ? "Save changes" : "Add property"}</button>
                {editId && (
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={() => {
                      setEditId(null);
                      setForm(emptyProp);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Section>

          <Section title="Properties">
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={onlyDeals}
                onChange={(e) => setOnlyDeals(e.target.checked)}
              />
              Show only investment flags (≥15% below district benchmark)
            </label>
            <p className="mb-3 text-xs text-muted-foreground">
              "Potential Deal" is based on user-defined benchmarks, not verified market valuations.
              Est. profit = resale − price − renovation; ROI = profit ÷ (price + renovation).
              Simplified estimates excluding taxes, fees, financing and holding costs.
            </p>
            <div className="w-full max-w-full overflow-x-auto">
              <table className="w-full min-w-max border-collapse">
                <thead className="border-b border-border bg-muted">
                  <tr>
                    {[
                      "Address",
                      "District",
                      "Price",
                      "Size",
                      "€/m²",
                      "Renovation",
                      "Est. Resale",
                      "Est. Profit*",
                      "Est. ROI*",
                      "Source",
                      "Date",
                      "Status",
                      "Listing",
                      "",
                    ].map((h) => (
                      <th key={h} className={th}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => {
                    const deal = isDeal(p);
                    const b = bench[p.district] ?? 0;
                    return (
                      <tr
                        key={p.id}
                        className={"border-b border-border " + (deal ? "bg-primary/5" : "")}
                      >
                        <td className={td}>
                          {p.address}
                          {deal && (
                            <span className="ml-2 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                              Potential Deal
                            </span>
                          )}
                          {(p.rooms ||
                            p.floor ||
                            p.year ||
                            p.building ||
                            p.heating ||
                            p.condition) && (
                            <div className="text-xs text-muted-foreground">
                              {[
                                p.rooms && `${p.rooms} room`,
                                p.floor && `floor ${p.floor}`,
                                p.year && `built ${p.year}`,
                                p.building,
                                p.heating && `${p.heating} heating`,
                                p.condition,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          )}
                          {p.note && <div className="text-xs text-muted-foreground">{p.note}</div>}
                          {p.demo && (
                            <div className="text-xs italic text-muted-foreground">
                              Fictional demo property — not a real listing
                            </div>
                          )}
                        </td>
                        <td className={td}>{p.district}</td>
                        <td className={td}>{eur(p.price)}</td>
                        <td className={td}>{p.size} m²</td>
                        <td className={td}>
                          {eur(ppm(p))}
                          {b > 0 && (
                            <span className="ml-1 text-xs text-muted-foreground">
                              ({Math.round((ppm(p) / b - 1) * 100)}%)
                            </span>
                          )}
                        </td>
                        <td className={td}>{p.renovation ? eur(p.renovation) : "—"}</td>
                        <td className={td}>{p.resale ? eur(p.resale) : "—"}</td>
                        <td className={td}>
                          {p.resale ? eur(p.resale - p.price - (p.renovation ?? 0)) : "—"}
                        </td>
                        <td className={td}>
                          {p.resale
                            ? (
                                ((p.resale - p.price - (p.renovation ?? 0)) /
                                  (p.price + (p.renovation ?? 0))) *
                                100
                              ).toFixed(1) + "%"
                            : "—"}
                        </td>
                        <td className={td}>{p.source}</td>
                        <td className={td}>{p.date}</td>
                        <td className={td}>
                          <select
                            className="rounded border border-input bg-background px-1 py-0.5 text-xs"
                            value={p.status}
                            onChange={(e) =>
                              setProps(
                                props.map((x) =>
                                  x.id === p.id ? { ...x, status: e.target.value as Status } : x,
                                ),
                              )
                            }
                          >
                            {STATUSES.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className={td}>
                          {p.url ? (
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline"
                            >
                              View Listing
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className={td + " space-x-1"}>
                          <button className={btnGhost} onClick={() => edit(p)}>
                            Edit
                          </button>
                          <button
                            className={btnGhost + " text-destructive"}
                            onClick={() => del(p.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {shown.length === 0 && (
                    <tr>
                      <td
                        colSpan={14}
                        className="px-3 py-6 text-center text-sm text-muted-foreground"
                      >
                        No properties.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Investment Filter — District Benchmarks (€/m²)">
            <p className="mb-3 text-sm text-muted-foreground">
              Properties at or below 85% of their district benchmark are flagged as Potential Deal.
              All seeded benchmarks are fictional.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {DISTRICTS.map((d) => (
                <label key={d} className="text-xs">
                  {d}
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={bench[d] ?? 0}
                    onChange={(e) => setBench({ ...bench, [d]: Number(e.target.value) })}
                  />
                </label>
              ))}
            </div>
          </Section>

          <Section title="Broker CRM">
            <form
              onSubmit={submitBroker}
              className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4"
            >
              <label className="text-xs">
                Name
                <input
                  required
                  className={input}
                  value={bForm.name}
                  onChange={(e) => setBForm({ ...bForm, name: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Agency
                <input
                  className={input}
                  value={bForm.agency}
                  onChange={(e) => setBForm({ ...bForm, agency: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Phone
                <input
                  className={input}
                  value={bForm.phone}
                  onChange={(e) => setBForm({ ...bForm, phone: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Email
                <input
                  type="email"
                  className={input}
                  value={bForm.email}
                  onChange={(e) => setBForm({ ...bForm, email: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Districts
                <input
                  className={input}
                  value={bForm.districts}
                  onChange={(e) => setBForm({ ...bForm, districts: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Last contact
                <input
                  type="date"
                  className={input}
                  value={bForm.lastContact}
                  onChange={(e) => setBForm({ ...bForm, lastContact: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Next follow-up
                <input
                  type="date"
                  className={input}
                  value={bForm.nextFollowUp}
                  onChange={(e) => setBForm({ ...bForm, nextFollowUp: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Profile URL (optional)
                <input
                  type="url"
                  className={input}
                  value={bForm.url}
                  onChange={(e) => setBForm({ ...bForm, url: e.target.value })}
                />
              </label>
              <label className="text-xs">
                Outreach status
                <select
                  className={input}
                  value={bForm.status}
                  onChange={(e) => setBForm({ ...bForm, status: e.target.value as Outreach })}
                >
                  {OUTREACH.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <button className={btn}>{bEditId ? "Save" : "Add broker"}</button>
              </div>
            </form>
            <div className="w-full max-w-full overflow-x-auto">
              <table className="w-full min-w-max border-collapse">
                <thead className="border-b border-border bg-muted">
                  <tr>
                    {[
                      "Broker",
                      "Agency",
                      "Districts",
                      "Phone",
                      "Email",
                      "Last contact",
                      "Next follow-up",
                      "Status",
                      "",
                    ].map((h) => (
                      <th key={h} className={th}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {brokers.map((b) => (
                    <tr key={b.id} className="border-b border-border">
                      <td className={td}>
                        {b.name}
                        {b.demo && (
                          <div className="text-xs italic text-muted-foreground">
                            Fictional demo contact
                          </div>
                        )}
                        {b.url && (
                          <div>
                            <a
                              href={b.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary underline"
                            >
                              Profile
                            </a>
                          </div>
                        )}
                      </td>
                      <td className={td}>{b.agency}</td>
                      <td className={td}>{b.districts ?? ""}</td>
                      <td className={td}>{b.phone}</td>
                      <td className={td}>{b.email ?? ""}</td>
                      <td className={td}>{b.lastContact}</td>
                      <td className={td}>{b.nextFollowUp}</td>
                      <td className={td}>
                        <select
                          className="rounded border border-input bg-background px-1 py-0.5 text-xs"
                          value={b.status ?? "Not contacted"}
                          onChange={(e) =>
                            setBrokers(
                              brokers.map((x) =>
                                x.id === b.id ? { ...x, status: e.target.value as Outreach } : x,
                              ),
                            )
                          }
                        >
                          {OUTREACH.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className={td + " space-x-1"}>
                        <button
                          className={btnGhost}
                          onClick={() => {
                            setBEditId(b.id);
                            setBForm({
                              name: b.name,
                              agency: b.agency,
                              phone: b.phone,
                              lastContact: b.lastContact,
                              nextFollowUp: b.nextFollowUp,
                              districts: b.districts ?? "",
                              email: b.email ?? "",
                              url: b.url ?? "",
                              status: b.status ?? "Not contacted",
                            });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className={btnGhost + " text-destructive"}
                          onClick={() => setBrokers(brokers.filter((x) => x.id !== b.id))}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {brokers.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-3 py-6 text-center text-sm text-muted-foreground"
                      >
                        No brokers.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              All preloaded broker names, agencies, phone numbers and profile links are fictional
              demonstration data. No real contact details, partnerships or previous conversations
              are represented.
            </p>
          </Section>

          <Section title="Automation — Planned, not operational">
            <div className="flex flex-col items-stretch gap-2 text-sm lg:flex-row lg:items-center">
              <div className="rounded-md border border-border p-3">
                <div className="font-medium">Inputs</div>
                <ul className="text-muted-foreground">
                  <li>Facebook / manual entry</li>
                  <li>Property portal alerts</li>
                  <li>Broker emails</li>
                </ul>
              </div>
              {["Make.com", "Central database", "Telegram notification"].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <span className="text-primary">→</span>
                  <div className="rounded-md border border-border p-3 font-medium">
                    {s}
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      Planned
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-md border border-primary/40 bg-primary/5 p-3">
                <div className="font-medium">Implemented now</div>
                <ul className="text-muted-foreground">
                  <li>Manual property entry, edit, delete</li>
                  <li>Automatic €/m² calculation</li>
                  <li>District benchmark "Potential Deal" flags</li>
                  <li>Broker CRM with outreach status</li>
                </ul>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="font-medium">Not implemented</div>
                <ul className="text-muted-foreground">
                  <li>Automatic portal or Facebook alerts</li>
                  <li>Make.com scenarios</li>
                  <li>Telegram notifications</li>
                  <li>Broker email ingestion</li>
                </ul>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              No scraping, syncing or notifications are performed by this demo — the flow above is a
              plan, not a running feature.
            </p>
          </Section>
        </main>
      )}
    </div>
  );
}
