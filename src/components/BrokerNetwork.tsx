import { useEffect, useMemo, useState } from "react";

type Priority = "High" | "Medium" | "Low";
type CStatus = "Not contacted" | "Contacted" | "Responded" | "Meeting scheduled" | "Partner";
type NetBroker = { id: string; name: string; agency: string; phone: string; url: string; priority: Priority; status: CStatus; lastContact: string; nextFollowUp: string; notes: string; listings: string; districts: string };
type Slot = { location?: string; floor?: string; broker?: string; phone?: string; focus?: boolean; url: string; district: string; asking: string; area: string; renovation: string; target: string; offer: string; rationale: string };

const PRIORITIES: Priority[] = ["High", "Medium", "Low"];
const CSTATUSES: CStatus[] = ["Not contacted", "Contacted", "Responded", "Meeting scheduled", "Partner"];
const RAW: [string, string, string, string][] = [
  ["Paulius Nečiūnas", "CAPITAL", "+370 683 62447", "https://www.capital.lt/lt/paulius-neciunas-b2714"],
  ["Rūta Nazarova", "CAPITAL", "+370 693 60400", "https://www.capital.lt/lt/ruta-nazarova-b3481"],
  ["Ramūnas Pečiulaitis", "CAPITAL", "+370 603 11811", "https://www.capital.lt/lt/ramunas-peciulaitis-b1741"],
  ["Rūta Grėbliūnienė", "CAPITAL", "+370 687 71156", "https://www.capital.lt/lt/ruta-grebliuniene-b3312"],
  ["Egidijus Vilkas", "CAPITAL", "+370 611 26643", "https://www.capital.lt/en/egidijus-vilkas-b3605"],
  ["Sandra Valinčė", "CAPITAL", "+370 684 47759", "https://www.capital.lt/lt/sandra-valince-b3617"],
  ["Ieva Sungailienė", "CAPITAL", "+370 683 72205", "https://www.capital.lt/lt/ieva-sungailiene-b3631"],
  ["Ignas Kulys", "CAPITAL", "+370 612 03203", "https://www.capital.lt/lt/ignas-kulys-b3000"],
  ["Darius Daugėla", "CAPITAL", "+370 676 22040", "https://www.capital.lt/lt/darius-daugela-b3011"],
  ["Aidis Jaškevičius", "CAPITAL", "+370 627 29970", "https://www.capital.lt/lt/aidis-jaskevicius-b1695"],
  ["Justina Motiejūnienė", "CAPITAL", "+370 614 07425", "https://www.capital.lt/lt/justina-motiejuniene-b2692"],
  ["Gina Mackevičienė", "CAPITAL", "+370 699 07595", "https://m.aruodas.lt/gina-mackeviciene/"],
  ["Agnė Ilevičienė", "Savas Būstas", "+370 699 98981", "https://www.savasbustas.lt/biurai/kaunas"],
  ["Anastasija Romaševa", "Savas Būstas", "+370 667 19797", "https://www.savasbustas.lt/biurai/kaunas"],
  ["Viktorija Zubanaitė", "Savas Būstas", "+370 600 06308", "https://www.savasbustas.lt/biurai/kaunas"],
];
const INIT: NetBroker[] = RAW.map(([name, agency, phone, url], i) => ({ id: "nb" + (i + 1), name, agency, phone, url, priority: "Medium", status: "Not contacted", lastContact: "", nextFollowUp: "", notes: "", listings: "", districts: "" }));
const SEED_SLOTS: Slot[] = [
  { location: "Kaunas, Šilainiai, Baltų pr. 2", url: "https://m.aruodas.lt/1-3728900", district: "Šilainiai", asking: "119000", area: "36.38", floor: "8/12", broker: "Vismantas Stoškus, CAPITAL", phone: "+370 699 86608", renovation: "", target: "", offer: "107000", rationale: "High asking price per square metre; investigate comparable transactions and property condition before negotiating." },
  { location: "Kaunas, Aukštieji Šančiai, Ratnyčios g.", url: "https://m.aruodas.lt/1-3704186", district: "Aukštieji Šančiai", asking: "82000", area: "28.97", floor: "7/9", broker: "Darius Raginskis, Nampro", phone: "+370 698 36145", renovation: "", target: "", offer: "74000", focus: true, rationale: "Older but serviceable renovation; investigate cosmetic improvement costs and comparable local properties." },
  { location: "Kaunas, Petrašiūnai, Naglio g. 4A", url: "https://m.aruodas.lt/1-3692043", district: "Petrašiūnai", asking: "39900", area: "21", floor: "6/8", broker: "Šarūnas Navickas, Adomax", phone: "+370 645 00490", renovation: "", target: "", offer: "37000", rationale: "Lower acquisition price but limited renovation upside because the apartment is already refurbished." },
];
const eu = (n: number) => (n ? "€" + Math.round(n).toLocaleString("en-US") : "—");
const ppmOf = (s: Slot) => (Number(s.area) > 0 ? Number(s.asking) / Number(s.area) : 0);
const discOf = (s: Slot) => (Number(s.asking) > 0 && Number(s.offer) > 0 ? ((Number(s.asking) - Number(s.offer)) / Number(s.asking)) * 100 : 0);
const EMPTY_SLOT: Slot = { url: "", district: "", asking: "", area: "", renovation: "", target: "", offer: "", rationale: "" };

function useLocal<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init);
  const [ready, setReady] = useState(false);
  useEffect(() => { const r = localStorage.getItem(key); if (r) { try { setV(JSON.parse(r) as T); } catch { /* ignore */ } } setReady(true); }, [key]);
  useEffect(() => { if (ready) localStorage.setItem(key, JSON.stringify(v)); }, [key, v, ready]);
  return [v, setV] as const;
}

const input = "w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring";
const th = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap cursor-pointer select-none";
const td = "px-3 py-2 text-sm align-top";
const NV = <span className="text-xs text-muted-foreground">Not verified</span>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="min-w-0 max-w-full rounded-lg border border-border bg-card p-5"><h2 className="mb-4 text-lg font-semibold">{title}</h2>{children}</section>;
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
  const [list, setList] = useLocal<NetBroker[]>("kpt-network", INIT);
  const [slots, setSlots] = useLocal<Slot[]>("kpt-acq-slots-v2", SEED_SLOTS);
  const [verified, setVerified] = useLocal<string[]>("kpt-network-verified", []);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: keyof NetBroker; asc: boolean }>({ k: "name", asc: true });
  const [copied, setCopied] = useState("");

  const upd = (id: string, f: Partial<NetBroker>) => setList(list.map((b) => (b.id === id ? { ...b, ...f } : b)));
  const updSlot = (i: number, f: Partial<Slot>) => setSlots(slots.map((s, j) => (j === i ? { ...s, ...f } : s)));
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    const f = list.filter((b) => [b.name, b.agency, b.phone, b.districts, b.status, b.priority, b.notes].join(" ").toLowerCase().includes(t));
    return [...f].sort((a, b) => String(a[sort.k]).localeCompare(String(b[sort.k]), "lt") * (sort.asc ? 1 : -1));
  }, [list, q, sort]);
  const sortBy = (k: keyof NetBroker) => setSort((s) => ({ k, asc: s.k === k ? !s.asc : true }));
  const arrow = (k: keyof NetBroker) => (sort.k === k ? (sort.asc ? " ▲" : " ▼") : "");

  const contacted = list.filter((b) => b.status !== "Not contacted").length;
  const responded = list.filter((b) => ["Responded", "Meeting scheduled", "Partner"].includes(b.status)).length;
  const [cmpSort, setCmpSort] = useState<"ppm" | "asking" | "disc">("ppm");
  const cmp = [...slots.map((s, i) => ({ s, i }))].sort((a, b) => (cmpSort === "ppm" ? ppmOf(a.s) - ppmOf(b.s) : cmpSort === "asking" ? Number(a.s.asking) - Number(b.s.asking) : discOf(b.s) - discOf(a.s)));
  const qualified = slots.filter((s) => s.url && Number(s.asking) > 0 && Number(s.area) > 0).length;
  const copy = (k: string, t: string) => { void navigator.clipboard.writeText(t); setCopied(k); setTimeout(() => setCopied(""), 1500); };

  return (
    <div className="space-y-6">
      <p className="rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground">Browser-local demo: edits are saved only in this browser on this device. This is not a shared cloud CRM.</p>

      <Section title="Broker Network">
        <p className="mb-3 text-sm font-medium text-amber-700">Public research contacts — details require re-verification before outreach</p>
        <input className={input + " mb-3 max-w-sm"} placeholder="Search name, agency, district, status…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1400px] border-collapse">
            <thead className="border-b border-border"><tr>
              <th className={th} onClick={() => sortBy("name")}>Name{arrow("name")}</th>
              <th className={th} onClick={() => sortBy("agency")}>Agency{arrow("agency")}</th>
              <th className={th}>Phone</th><th className={th}>Source</th><th className={th}>Email</th>
              <th className={th} onClick={() => sortBy("priority")}>Priority{arrow("priority")}</th>
              <th className={th} onClick={() => sortBy("status")}>Contact status{arrow("status")}</th>
              <th className={th} onClick={() => sortBy("lastContact")}>Last contact{arrow("lastContact")}</th>
              <th className={th} onClick={() => sortBy("nextFollowUp")}>Next follow-up{arrow("nextFollowUp")}</th>
              <th className={th}>Active listings (verified)</th><th className={th}>Preferred districts</th><th className={th}>Notes</th><th className={th}>Verified</th>
            </tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-b border-border">
                  <td className={td + " whitespace-nowrap font-medium"}>{b.name}</td>
                  <td className={td + " whitespace-nowrap"}>{b.agency}</td>
                  <td className={td + " whitespace-nowrap"}>{b.phone}</td>
                  <td className={td}><a href={b.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">Profile</a></td>
                  <td className={td}>{NV}</td>
                  <td className={td}><select className={input} value={b.priority} onChange={(e) => upd(b.id, { priority: e.target.value as Priority })}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></td>
                  <td className={td}><select className={input} value={b.status} onChange={(e) => upd(b.id, { status: e.target.value as CStatus })}>{CSTATUSES.map((p) => <option key={p}>{p}</option>)}</select></td>
                  <td className={td}><input type="date" className={input} value={b.lastContact} onChange={(e) => upd(b.id, { lastContact: e.target.value })} /></td>
                  <td className={td}><input type="date" className={input} value={b.nextFollowUp} onChange={(e) => upd(b.id, { nextFollowUp: e.target.value })} /></td>
                  <td className={td}><input type="number" min={0} className={input + " w-24"} placeholder="Not verified" value={b.listings} onChange={(e) => upd(b.id, { listings: e.target.value })} /></td>
                  <td className={td}><input className={input} placeholder="Not verified" value={b.districts} onChange={(e) => upd(b.id, { districts: e.target.value })} /></td>
                  <td className={td}><input className={input + " min-w-48"} value={b.notes} onChange={(e) => upd(b.id, { notes: e.target.value })} /></td>
                  <td className={td + " text-center"}><input type="checkbox" aria-label={`Verified ${b.name}`} checked={verified.includes(b.id)} onChange={(e) => setVerified(e.target.checked ? [...verified, b.id] : verified.filter((x) => x !== b.id))} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Only enter active listings and districts after verifying them. Tick "Verified" once contact details are re-checked.</p>
      </Section>

      <Section title="Acquisition Analysis">
        <p className="mb-3 text-xs text-muted-foreground">Broker-listed apartments found on Aruodas. Listing found — availability not confirmed. Renovation costs, comparables and broker responses are not yet researched.</p>
        <div className="mb-2 flex items-center gap-2 text-xs"><span className="text-muted-foreground">Sort comparison by</span>
          <select className={input + " w-auto"} value={cmpSort} onChange={(e) => setCmpSort(e.target.value as "ppm" | "asking" | "disc")}><option value="ppm">€/m² (low → high)</option><option value="asking">Asking price (low → high)</option><option value="disc">Offer discount (high → low)</option></select></div>
        <div className="mb-4 overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse">
            <thead className="border-b border-border"><tr>{["Location", "Floor", "Asking", "Area", "€/m²", "Opening offer", "Discount", "Broker", "Status", "Source"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>{cmp.map(({ s, i }) => (
              <tr key={i} className={"border-b border-border " + (s.focus ? "bg-primary/5" : "")}>
                <td className={td}>{s.location || `Slot ${i + 1}`}{s.focus && <div className="mt-1 inline-block rounded bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">Investigate first — renovation strategy (not a confirmed deal)</div>}</td>
                <td className={td}>{s.floor || "—"}</td><td className={td}>{eu(Number(s.asking))}</td><td className={td}>{s.area ? s.area + " m²" : "—"}</td>
                <td className={td + " font-semibold"}>{eu(ppmOf(s))}</td><td className={td}>{eu(Number(s.offer))}</td><td className={td}>{discOf(s) ? discOf(s).toFixed(1) + "%" : "—"}</td>
                <td className={td}>{s.broker || "—"}{s.phone && <div className="text-xs text-muted-foreground">{s.phone}</div>}</td>
                <td className={td + " text-xs text-amber-700"}>Listing found — availability not confirmed</td>
                <td className={td}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">{s.url.replace("https://", "")}</a> : "—"}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {slots.map((s, i) => {
            const ppm = Number(s.area) > 0 ? Number(s.asking) / Number(s.area) : 0;
            const f = (k: keyof Slot, label: string, type = "text") => (
              <label className="text-xs">{label}<input type={type} className={input} value={String(s[k] ?? "")} onChange={(e) => updSlot(i, { [k]: e.target.value })} /></label>
            );
            return (
              <div key={i} className={"space-y-2 rounded-md border p-3 " + (s.focus ? "border-primary bg-primary/5" : "border-border")}>
                <div className="text-sm font-semibold">{s.location || `Research slot ${i + 1}`}</div>
                <div className="text-xs text-amber-700">Listing found — availability not confirmed</div>
                {s.broker && <div className="text-xs text-muted-foreground">Floor {s.floor} · {s.broker} · {s.phone}</div>}
                {f("url", "Listing URL", "url")}{f("district", "District")}{f("asking", "Asking price (€)", "number")}{f("area", "Area (m²)", "number")}
                <div className="text-xs">Price per m²: <span className="font-semibold">{ppm ? "€" + Math.round(ppm).toLocaleString("en-US") : "—"}</span> · Offer discount: <span className="font-semibold">{discOf(s) ? discOf(s).toFixed(1) + "%" : "—"}</span></div>
                {f("renovation", "Estimated renovation cost (€)", "number")}{f("target", "Target purchase price (€)", "number")}{f("offer", "Opening offer (€)", "number")}
                <label className="text-xs">Negotiation rationale<textarea rows={3} className={input} value={s.rationale} onChange={(e) => updSlot(i, { rationale: e.target.value })} /></label>
                <button type="button" className="rounded-md border border-input px-3 py-1.5 text-xs hover:bg-muted" onClick={() => updSlot(i, EMPTY_SLOT)}>Clear slot</button>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Broker Outreach Templates">
        <p className="mb-3 text-xs text-muted-foreground">Send only after approval. No partnership exists yet; commission terms require a written agreement.</p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {([["Lithuanian", LT], ["English", EN]] as [string, string][]).map(([k, t]) => (
            <div key={k} className="rounded-md border border-border p-3">
              <div className="mb-2 flex items-center justify-between"><span className="text-sm font-semibold">{k}</span>
                <button type="button" className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90" onClick={() => copy(k, t)}>{copied === k ? "Copied" : "Copy"}</button></div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-muted-foreground">{t}</pre>
            </div>
          ))}
        </div>
      </Section>

      <Section title="First 30 Days">
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[["Verified broker contacts", `${verified.length} / ${list.length}`], ["Qualified apartment opportunities", String(qualified)], ["Broker response rate", contacted ? Math.round((responded / contacted) * 100) + "%" : "—"]].map(([l, v]) => (
            <div key={l} className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground">{l}</div><div className="text-2xl font-semibold">{v}</div></div>
          ))}
        </div>
        <ol className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[["Week 1", "Verify 15 brokers and shortlist 5 priority contacts."], ["Week 2", "Prepare and send outreach after approval; log responses."], ["Week 3", "Analyse listings and arrange property viewings."], ["Week 4", "Review offers, follow up and evaluate partnerships."]].map(([w, t]) => (
            <li key={w} className="rounded-md border border-primary/40 bg-primary/5 p-3"><div className="font-semibold">{w}</div><div className="text-muted-foreground">{t}</div></li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted-foreground">Response rate = brokers who responded, scheduled a meeting or became partners ÷ brokers contacted. Qualified opportunity = slot with URL, asking price and area.</p>
      </Section>
    </div>
  );
}
