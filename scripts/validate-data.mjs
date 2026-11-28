// Checks data.json for broken references and bad values. Run: node scripts/validate-data.mjs
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(new URL("../data.json", import.meta.url)));
const errs = [];
const err = m => errs.push(m);
const date = /^\d{4}-\d{2}-\d{2}$/;
if (!date.test(d.meta.asOf)) err("meta.asOf must be YYYY-MM-DD");
const src = new Set(Object.keys(d.meta.sources));
const svc = new Set(d.services.map(s => s.id));
const acct = new Set(d.accounts.map(a => a.id));
const cards = new Set(d.accounts.filter(a => a.kind === "card").map(a => a.id));
const ids = new Set();
// plan, bundle, perk and promo ids share one namespace (the app looks them up together)
const uniq = (id, where) => { if (ids.has(id)) err(`duplicate id ${id} (${where})`); ids.add(id); };
const price = (v, where) => { if (typeof v !== "number" || v < 0 || v > 500) err(`${where}: bad price ${v}`); };
const conf = (v, where) => { if (!["confirmed", "single", "estimate"].includes(v)) err(`${where}: confidence must be confirmed|single|estimate`); };
const srcOk = (v, where) => { if (!src.has(v)) err(`${where}: unknown src ${v}`); };
const covers = (c, where) => { if (!c || !Object.keys(c).length) err(`${where}: empty covers`); for (const [s, l] of Object.entries(c || {})) { if (!svc.has(s)) err(`${where}: unknown service ${s}`); if (![1, 2, 3].includes(l)) err(`${where}: level must be 1-3`); } };
const creds = (c, where) => (c || []).forEach(x => { if (!cards.has(x)) err(`${where}: unknown card ${x}`); });
const kinds = ["membership", "switch", "card", "eligibility"];
const acctIds = new Set();
for (const a of d.accounts) { if (acctIds.has(a.id)) err(`duplicate account ${a.id}`); acctIds.add(a.id); if (!kinds.includes(a.kind)) err(`account ${a.id}: bad kind`); if ((a.kind === "membership" || a.kind === "card") && typeof a.monthlyCost !== "number") err(`account ${a.id}: needs monthlyCost`); }
const svcIds = new Set();
for (const s of d.services) {
  if (svcIds.has(s.id)) err(`duplicate service ${s.id}`); svcIds.add(s.id); creds(s.credits, s.id);
  if (!s.category) err(`service ${s.id}: missing category`);
  if (!s.plans?.length) err(`service ${s.id}: no plans`);
  for (const p of s.plans || []) { uniq(p.id, "plan"); price(p.price, p.id); if (p.annual != null) price(p.annual / 12, p.id + " annual/12"); conf(p.confidence, p.id); srcOk(p.src, p.id); if (![1, 2, 3].includes(p.level)) err(`${p.id}: bad level`); }
}
for (const b of d.bundles) { uniq(b.id, "bundle"); price(b.price, b.id); covers(b.covers, b.id); conf(b.confidence, b.id); srcOk(b.src, b.id); creds(b.credits, b.id); }
for (const p of d.perks) { uniq(p.id, "perk"); price(p.price, p.id); covers(p.covers, p.id); conf(p.confidence, p.id); srcOk(p.src, p.id); if (!acct.has(p.requires)) err(`${p.id}: unknown account ${p.requires}`); }
for (const c of d.cardCredits) { if (!cards.has(c.card)) err(`cardCredit: unknown card ${c.card}`); price(c.monthly, "credit " + c.card); srcOk(c.src, "credit " + c.card); }
for (const p of d.promos) { uniq(p.id, "promo"); covers(p.covers, p.id); price(p.price, p.id); price(p.regular, p.id); if (!date.test(p.expires)) err(`${p.id}: expires must be YYYY-MM-DD`); if (!(p.months >= 1)) err(`${p.id}: months`); srcOk(p.src, p.id); }
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log(`data.json OK: ${d.services.length} services, ${d.bundles.length} bundles, ${d.perks.length} perks, ${d.accounts.length} accounts, ${d.promos.length} promos (as of ${d.meta.asOf})`);
