import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Leaf, Search, Upload, Send, Sun, Moon,
  ChevronRight, X, Droplets, Thermometer, Sprout, ShieldCheck,
  AlertTriangle, Check, Menu, ArrowRight, Sparkles, ScanLine,
} from "lucide-react";

/* ----------------------------------------------------------------------
   DATA
---------------------------------------------------------------------- */

const DISEASES = {
  "tomato-early-blight": {
    id: "tomato-early-blight", plantId: "tomato", name: "Early Blight",
    symptoms: ["Concentric brown rings on lower, older leaves", "Yellow halo surrounding each spot", "Leaves eventually dry out and drop"],
    treatment: ["Apply a copper-based fungicide at first sign", "Remove and discard infected leaves", "Improve airflow by staking and pruning"],
    prevention: ["Rotate crops on a 2–3 year cycle", "Mulch to stop soil splashing onto leaves", "Water at the base, never overhead"],
  },
  "tomato-late-blight": {
    id: "tomato-late-blight", plantId: "tomato", name: "Late Blight",
    symptoms: ["Dark, water-soaked patches that spread fast", "Pale white mold on the underside in humid weather", "Whole plants can collapse within days"],
    treatment: ["Use a chlorothalonil or copper fungicide", "Remove and destroy infected plants immediately", "Do not compost affected material"],
    prevention: ["Choose late-blight-resistant varieties", "Space plants generously for airflow", "Avoid overhead irrigation, especially at night"],
  },
  "tomato-leaf-mold": {
    id: "tomato-leaf-mold", plantId: "tomato", name: "Leaf Mold",
    symptoms: ["Pale yellow patches on the leaf's top surface", "Olive-green fuzzy mold underneath", "Most common in humid greenhouses or tunnels"],
    treatment: ["Increase ventilation and reduce humidity", "Thin foliage to open the canopy", "Apply fungicide only if spread is severe"],
    prevention: ["Space plants further apart", "Ventilate greenhouses actively", "Water early in the day so leaves dry fast"],
  },
  "apple-scab": {
    id: "apple-scab", plantId: "apple", name: "Apple Scab",
    symptoms: ["Olive-green to black spots on leaves", "Corky, scabby lesions on fruit skin", "Leaves may twist and drop early"],
    treatment: ["Begin fungicide sprays at bud break", "Rake and destroy fallen leaves each autumn", "Prune for an open, airy canopy"],
    prevention: ["Plant scab-resistant cultivars", "Practice thorough orchard sanitation", "Prune to keep foliage drying quickly"],
  },
  "apple-fire-blight": {
    id: "apple-fire-blight", plantId: "apple", name: "Fire Blight",
    symptoms: ["Blackened shoots that curl like a shepherd's crook", "Blossoms wilt and turn brown suddenly", "Cankers ooze in warm, wet weather"],
    treatment: ["Prune well below the infection and disinfect tools", "Apply streptomycin during bloom if recommended locally", "Remove severely infected limbs"],
    prevention: ["Avoid excess nitrogen fertilizer", "Choose resistant rootstocks and varieties", "Prune only during dry weather"],
  },
  "potato-late-blight": {
    id: "potato-late-blight", plantId: "potato", name: "Late Blight",
    symptoms: ["Dark lesions on leaves with a papery edge", "White fungal growth on the underside", "Tubers develop a reddish-brown rot"],
    treatment: ["Apply protectant fungicide before wet spells", "Cut and remove infected haulm before harvest", "Harvest only in dry conditions"],
    prevention: ["Start with certified, disease-free seed potatoes", "Hill soil well to protect developing tubers", "Avoid overhead watering in humid spells"],
  },
  "potato-common-scab": {
    id: "potato-common-scab", plantId: "potato", name: "Common Scab",
    symptoms: ["Rough, corky lesions on the tuber skin", "Cosmetic only — flesh underneath stays edible", "Worse in dry, alkaline soil"],
    treatment: ["No cure once present; use unaffected tubers", "Keep soil consistently moist while tubers form"],
    prevention: ["Keep soil pH below 5.5 where possible", "Avoid over-liming the growing bed", "Rotate away from potatoes for 3+ years"],
  },
  "corn-northern-leaf-blight": {
    id: "corn-northern-leaf-blight", plantId: "corn", name: "Northern Leaf Blight",
    symptoms: ["Long, grey-green, cigar-shaped lesions", "Lesions merge and can blight entire leaves", "Spreads fastest in humid, mild weather"],
    treatment: ["Apply foliar fungicide at early symptoms", "Prioritize protecting the top leaves near tasseling"],
    prevention: ["Plant resistant hybrids", "Rotate crops away from corn residue", "Manage and bury old crop debris"],
  },
  "corn-common-rust": {
    id: "corn-common-rust", plantId: "corn", name: "Common Rust",
    symptoms: ["Small, reddish-brown pustules on both leaf sides", "Pustules can be rubbed off as powder", "Usually mild but can weaken young plants"],
    treatment: ["Fungicide only needed if infection is heavy early on", "Most fields tolerate it without intervention"],
    prevention: ["Choose rust-resistant hybrids", "Plant early to outrun peak spore season"],
  },
  "grapes-powdery-mildew": {
    id: "grapes-powdery-mildew", plantId: "grapes", name: "Powdery Mildew",
    symptoms: ["White, powdery patches on leaves and fruit", "Fruit can crack or scar if infected young", "Thrives in warm, dry days with humid nights"],
    treatment: ["Apply sulfur or potassium bicarbonate sprays", "Remove heavily infected shoots"],
    prevention: ["Manage the canopy to open it up for airflow", "Choose mildew-resistant varieties where possible"],
  },
  "grapes-downy-mildew": {
    id: "grapes-downy-mildew", plantId: "grapes", name: "Downy Mildew",
    symptoms: ["Yellow, oily-looking spots on upper leaf surface", "White downy growth underneath after rain", "Can spread rapidly in wet seasons"],
    treatment: ["Apply a copper-based fungicide promptly", "Remove infected leaves where practical"],
    prevention: ["Thin the canopy for faster drying", "Avoid overhead irrigation late in the day"],
  },
  "pepper-bacterial-spot": {
    id: "pepper-bacterial-spot", plantId: "pepper", name: "Bacterial Spot",
    symptoms: ["Small water-soaked spots on leaves", "Spots turn brown and scabby on fruit", "Worse after wind-driven rain"],
    treatment: ["Apply a copper-based bactericide early", "Remove and discard infected plant debris"],
    prevention: ["Start with certified disease-free seed", "Avoid working in fields while foliage is wet", "Rotate crops away from peppers and tomatoes"],
  },
  "strawberry-grey-mold": {
    id: "strawberry-grey-mold", plantId: "strawberry", name: "Grey Mold",
    symptoms: ["Fuzzy grey mold covering ripening fruit", "Spreads fastest in cool, humid weather", "Infected fruit softens and collapses quickly"],
    treatment: ["Remove and discard affected fruit right away", "Apply fungicide during bloom in high-risk seasons"],
    prevention: ["Mulch under plants to keep fruit off wet soil", "Space plants for airflow", "Water in the morning, never in the evening"],
  },
};

const PLANTS = [
  { id: "tomato", name: "Tomato", icon: "🍅", blurb: "Warm-season fruit, prone to blight in humid spells.",
    growingSeason: "Spring to summer, 60–85 days to first fruit",
    water: "1–1.5 in (2.5–4 cm) per week, at the base",
    temp: "21–27°C (70–80°F) is ideal",
    soil: "Well-drained loam, pH 6.0–6.8",
    fertilizer: "Balanced feed early; shift to potassium once flowering starts",
    lifeCycle: ["Germination", "Seedling", "Vegetative growth", "Flowering", "Fruiting", "Harvest"] },
  { id: "apple", name: "Apple", icon: "🍎", blurb: "Long-lived tree crop, sensitive to spring wetness.",
    growingSeason: "Blooms in spring, fruit ready late summer to fall",
    water: "Deep watering weekly; more during fruit set",
    temp: "Needs winter chill (below 7°C) plus a mild growing season",
    soil: "Well-drained loam, pH 6.0–7.0",
    fertilizer: "Light nitrogen in early spring; avoid excess close to harvest",
    lifeCycle: ["Dormancy", "Bud break", "Blossom", "Fruit set", "Ripening", "Harvest"] },
  { id: "potato", name: "Potato", icon: "🥔", blurb: "Cool-season tuber, watch soil moisture closely.",
    growingSeason: "70–120 days depending on variety",
    water: "Even moisture; avoid drought during tuber bulking",
    temp: "15–20°C (60–68°F) for best tuber growth",
    soil: "Loose, well-drained, slightly acidic pH 5.0–6.0",
    fertilizer: "Moderate nitrogen, higher potassium for tuber quality",
    lifeCycle: ["Sprouting", "Vegetative growth", "Tuber initiation", "Tuber bulking", "Maturation"] },
  { id: "corn", name: "Corn", icon: "🌽", blurb: "Fast-growing grain, heavy feeder in summer heat.",
    growingSeason: "60–100 days depending on variety",
    water: "1–1.5 in per week, critical during tasseling",
    temp: "18–27°C (65–80°F) for steady growth",
    soil: "Deep, fertile, well-drained loam, pH 6.0–6.8",
    fertilizer: "Nitrogen-heavy, split across planting and tasseling",
    lifeCycle: ["Germination", "Vegetative growth", "Tasseling", "Silking", "Grain fill", "Maturity"] },
  { id: "grapes", name: "Grapes", icon: "🍇", blurb: "Vining fruit, canopy airflow is everything.",
    growingSeason: "Buds in spring, harvest late summer to fall",
    water: "Deep, infrequent watering once established",
    temp: "Warm days, cool nights during ripening",
    soil: "Well-drained, even poor soils; pH 5.5–6.5",
    fertilizer: "Light nitrogen; avoid overfeeding, which weakens fruit quality",
    lifeCycle: ["Dormancy", "Bud break", "Flowering", "Fruit set", "Veraison", "Harvest"] },
  { id: "pepper", name: "Pepper", icon: "🌶️", blurb: "Heat-loving fruit, sensitive to cold snaps.",
    growingSeason: "Spring to summer, 60–90 days to fruit",
    water: "Consistent moisture, avoid waterlogging",
    temp: "21–29°C (70–85°F) ideal",
    soil: "Well-drained loam, pH 6.0–6.8",
    fertilizer: "Balanced feed early; potassium boost during fruiting",
    lifeCycle: ["Germination", "Seedling", "Flowering", "Fruit set", "Ripening", "Harvest"] },
  { id: "strawberry", name: "Strawberry", icon: "🍓", blurb: "Low-growing perennial, humidity invites mold.",
    growingSeason: "Spring planting, fruit through early summer",
    water: "1–2 in per week, keep fruit dry",
    temp: "15–26°C (60–80°F) for best fruiting",
    soil: "Well-drained, rich in organic matter, pH 5.5–6.8",
    fertilizer: "Light balanced feed; avoid excess nitrogen near fruiting",
    lifeCycle: ["Establishment", "Runner growth", "Flowering", "Fruit set", "Ripening", "Dormancy"] },
];

function diseasesForPlant(plantId) {
  return Object.values(DISEASES).filter((d) => d.plantId === plantId);
}

const CHAT_SUGGESTIONS = [
  "Why are my tomato leaves turning yellow?",
  "How often should I water potatoes?",
  "Best fertilizer for apple trees?",
];

const CHAT_KB = [
  { keys: ["tomato", "yellow"], a: "Yellowing tomato leaves are usually one of three things: early blight (look for brown rings with a yellow halo on the lower leaves), leaf mold (olive mold on the underside in humid air), or simple nitrogen hunger if there are no spots at all. Check the Disease Library for photos of the first two, and feed with a balanced fertilizer if the leaves are clean." },
  { keys: ["potato", "water"], a: "Potatoes want even moisture, especially once the tubers start bulking underground. Aim for the equivalent of about 1 in (2.5 cm) of water a week, more during dry heat, and let the top inch of soil dry slightly between waterings to avoid rot." },
  { keys: ["apple", "fertilizer"], a: "Give apple trees a light nitrogen feed right as growth starts in early spring, and stop feeding by mid-summer so new growth can harden off before winter. Too much nitrogen close to harvest softens the fruit and invites fire blight." },
  { keys: ["blight"], a: "Blight covers a few different fungal and bacterial diseases, but the shared advice is: remove infected leaves fast, avoid wetting foliage when you water, and rotate crops so spores don't build up in the soil year over year." },
  { keys: ["mildew"], a: "Powdery and downy mildew both love still, humid air. Thin the canopy so leaves dry quickly, water at the base rather than overhead, and treat early with sulfur (powdery) or copper (downy) sprays." },
  { keys: ["rotation", "rotate"], a: "Crop rotation on a 2–3 year cycle keeps soil-borne spores and pests from building up against the same family of plants. Avoid replanting tomatoes, peppers, and potatoes in the same bed back to back — they share several diseases." },
  { keys: ["strawberry"], a: "Strawberries are especially prone to grey mold in humid weather. Mulch underneath the plants so fruit doesn't sit on wet soil, space plants for airflow, and water in the morning so foliage dries before evening." },
  { keys: ["corn"], a: "Corn is a heavy nitrogen feeder — split your fertilizer across planting and the tasseling stage for the best grain fill. Watch for cigar-shaped grey lesions (northern leaf blight) if the season turns humid." },
  { keys: ["grape", "grapes"], a: "For grapes, airflow through the canopy matters more than almost anything else — it's the single best defense against both powdery and downy mildew. Thin leaves around the fruit zone as clusters develop." },
  { keys: ["pepper"], a: "Peppers like consistent moisture but hate wet feet, so well-drained soil is essential. Watch for small water-soaked spots on leaves after wind-driven rain — that's usually bacterial spot, best treated with a copper spray." },
];

function answerChat(text) {
  const lower = text.toLowerCase();
  const hit = CHAT_KB.find((k) => k.keys.every((kw) => lower.includes(kw)));
  if (hit) return hit.a;
  const partial = CHAT_KB.find((k) => k.keys.some((kw) => lower.includes(kw)));
  if (partial) return partial.a;
  return "I don't have a specific answer for that yet in this demo, but try asking about watering, fertilizer, or a specific crop like tomato, apple, or potato — or browse the Disease Library for symptom photos and treatment steps.";
}

/* ----------------------------------------------------------------------
   SIGNATURE VISUAL — the scanning leaf mark
---------------------------------------------------------------------- */

function LeafScan({ size = 220, scanning = false, className = "" }) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id="leafFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent-2)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.35" />
        </linearGradient>
        <clipPath id="leafClip">
          <path d="M100 18 C 150 18 176 66 176 108 C 176 156 140 182 100 182 C 60 182 24 156 24 108 C 24 66 50 18 100 18 Z" />
        </clipPath>
      </defs>

      <circle cx="100" cy="100" r="94" fill="none" stroke="var(--panel-border)" strokeWidth="1" />
      <circle
        cx="100" cy="100" r="94" fill="none" stroke="var(--accent)" strokeWidth="1.5"
        strokeDasharray="8 10" opacity="0.6"
        style={{ transformOrigin: "100px 100px", animation: "spin 26s linear infinite" }}
      />

      <path
        d="M100 18 C 150 18 176 66 176 108 C 176 156 140 182 100 182 C 60 182 24 156 24 108 C 24 66 50 18 100 18 Z"
        fill="url(#leafFill)" stroke="var(--accent-2)" strokeWidth="2"
      />
      <path d="M100 32 L100 178" stroke="var(--bg)" strokeWidth="2.5" opacity="0.5" />
      {[46, 68, 90, 112, 134, 156].map((y, i) => (
        <path
          key={i}
          d={`M100 ${y} C ${100 + (i % 2 === 0 ? 34 : -34)} ${y + 6}, ${100 + (i % 2 === 0 ? 30 : -30)} ${y + 18}, 100 ${y + 20}`}
          stroke="var(--bg)" strokeWidth="1.4" fill="none" opacity="0.4"
        />
      ))}

      <g clipPath="url(#leafClip)">
        <rect
          x="24" y="0" width="152" height="14" fill="var(--accent)" opacity={scanning ? 0.85 : 0}
          style={{ animation: scanning ? "scanY 1.8s ease-in-out infinite" : "none" }}
        />
      </g>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes scanY { 0% { transform: translateY(0); } 50% { transform: translateY(186px); } 100% { transform: translateY(0); } }
      `}</style>
    </svg>
  );
}

/* ----------------------------------------------------------------------
   SMALL UI PRIMITIVES
---------------------------------------------------------------------- */

function Pill({ children, tone = "default" }) {
  const toneColor = tone === "danger" ? "var(--danger)" : tone === "accent2" ? "var(--accent-2)" : "var(--accent)";
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11.5, letterSpacing: "0.06em", textTransform: "uppercase", padding: "5px 10px",
        borderRadius: 999, border: `1px solid ${toneColor}55`, color: toneColor, background: `${toneColor}14`,
      }}
    >
      {children}
    </span>
  );
}

function Card({ children, style, onClick, className = "" }) {
  return (
    <div
      className={`ll-card ${className}`}
      onClick={onClick}
      style={{
        background: "var(--panel)", border: "1px solid var(--panel-border)", borderRadius: 18,
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", padding: 22,
        cursor: onClick ? "pointer" : "default", ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, letterSpacing: "0.14em",
      textTransform: "uppercase", color: "var(--accent)", marginBottom: 10, fontWeight: 600,
    }}>
      {children}
    </div>
  );
}

function DiseaseDetail({ disease, onBack }) {
  const plant = PLANTS.find((p) => p.id === disease.plantId);
  return (
    <div>
      <button className="ll-link-btn" onClick={onBack}><ChevronRight size={14} style={{ transform: "rotate(180deg)" }} /> Back</button>
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "14px 0 6px" }}>
        <span style={{ fontSize: 34 }}>{plant?.icon}</span>
        <div>
          <SectionLabel>{plant?.name}</SectionLabel>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 30, margin: 0, color: "var(--text)" }}>{disease.name}</h2>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 22 }}>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, color: "var(--danger)" }}>
            <AlertTriangle size={18} /><strong style={{ fontFamily: "'Fraunces', serif", fontSize: 18 }}>Symptoms</strong>
          </div>
          <ul className="ll-ul">{disease.symptoms.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, color: "var(--accent)" }}>
            <ShieldCheck size={18} /><strong style={{ fontFamily: "'Fraunces', serif", fontSize: 18 }}>Treatment</strong>
          </div>
          <ul className="ll-ul">{disease.treatment.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, color: "var(--accent-2)" }}>
            <Sprout size={18} /><strong style={{ fontFamily: "'Fraunces', serif", fontSize: 18 }}>Prevention</strong>
          </div>
          <ul className="ll-ul">{disease.prevention.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </Card>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------
   PAGES
---------------------------------------------------------------------- */

function HomePage({ go, query, setQuery, onSearchSubmit }) {
  return (
    <div>
      <section style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center", paddingTop: 12 }}>
        <div style={{ flex: "1 1 420px", minWidth: 280 }}>
          <Pill><Sparkles size={12} /> Smart Agriculture Platform</Pill>
          <h1 style={{
            fontFamily: "'Fraunces', serif", fontWeight: 650, fontSize: "clamp(38px, 6vw, 64px)",
            lineHeight: 1.04, margin: "18px 0 16px", color: "var(--text)",
          }}>
            Grow with clarity,<br />not guesswork.
          </h1>
          <p style={{ color: "var(--text-dim)", fontSize: 17, maxWidth: 460, lineHeight: 1.6, marginBottom: 26 }}>
            LeafLens AI helps you recognize plant disease early, understand what caused it,
            and treat it correctly — before it spreads through the field.
          </p>

          <form
            onSubmit={(e) => { e.preventDefault(); onSearchSubmit(); }}
            style={{ display: "flex", gap: 10, maxWidth: 420, marginBottom: 24 }}
          >
            <div style={{
              flex: 1, display: "flex", alignItems: "center", gap: 10, background: "var(--panel)",
              border: "1px solid var(--panel-border)", borderRadius: 12, padding: "10px 14px",
            }}>
              <Search size={16} color="var(--text-dim)" />
              <input
                value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a plant, e.g. Tomato"
                style={{ background: "none", border: "none", outline: "none", color: "var(--text)", width: "100%", fontFamily: "inherit", fontSize: 14 }}
              />
            </div>
            <button type="submit" className="ll-btn-ghost">Search</button>
          </form>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="ll-btn-primary" onClick={() => go("detector")}>
              <ScanLine size={16} /> Scan a leaf
            </button>
            <button className="ll-btn-ghost" onClick={() => go("plants")}>
              Explore plants <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div style={{ flex: "0 0 260px", display: "flex", justifyContent: "center" }}>
          <LeafScan size={260} />
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14, marginTop: 56 }}>
        {[
          ["14", "Diseases catalogued"], ["7", "Plant guides"], ["24/7", "Assistant availability"], ["100%", "Responsive design"],
        ].map(([num, label]) => (
          <Card key={label} style={{ textAlign: "center", padding: "22px 12px" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 30, color: "var(--accent)", fontWeight: 600 }}>{num}</div>
            <div style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 4 }}>{label}</div>
          </Card>
        ))}
      </section>

      <section style={{ marginTop: 64 }}>
        <SectionLabel>How it works</SectionLabel>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 30, margin: "0 0 26px", color: "var(--text)" }}>Three steps from leaf to answer</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          {[
            ["01", "Upload", "Snap a photo of the affected leaf and drop it into the detector.", Upload],
            ["02", "Scan", "The demo model checks it against common symptom patterns.", ScanLine],
            ["03", "Treat", "Get a clear diagnosis with treatment and prevention steps.", ShieldCheck],
          ].map(([n, title, desc, Icon]) => (
            <Card key={n}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Icon size={22} color="var(--accent-2)" />
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: "var(--text-dim)", fontSize: 13 }}>{n}</span>
              </div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 20, margin: "14px 0 6px", color: "var(--text)" }}>{title}</h3>
              <p style={{ color: "var(--text-dim)", fontSize: 14, lineHeight: 1.5, margin: 0 }}>{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 64, marginBottom: 20 }}>
        <SectionLabel>Plant library</SectionLabel>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 30, margin: "0 0 26px", color: "var(--text)" }}>Start with a familiar crop</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 14 }}>
          {PLANTS.map((p) => (
            <Card key={p.id} onClick={() => go("plants", p.id)} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32 }}>{p.icon}</div>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 16, marginTop: 8, color: "var(--text)" }}>{p.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 4 }}>{diseasesForPlant(p.id).length} diseases</div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function PlantsPage({ initialPlant, go }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(initialPlant || null);
  const [diseaseDetail, setDiseaseDetail] = useState(null);

  useEffect(() => { setSelected(initialPlant || null); }, [initialPlant]);

  const filtered = PLANTS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  const plant = PLANTS.find((p) => p.id === selected);

  if (plant && diseaseDetail) {
    return <DiseaseDetail disease={diseaseDetail} onBack={() => setDiseaseDetail(null)} />;
  }

  if (plant) {
    const diseases = diseasesForPlant(plant.id);
    return (
      <div>
        <button className="ll-link-btn" onClick={() => setSelected(null)}><ChevronRight size={14} style={{ transform: "rotate(180deg)" }} /> All plants</button>
        <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "16px 0 8px" }}>
          <span style={{ fontSize: 46 }}>{plant.icon}</span>
          <div>
            <SectionLabel>Plant profile</SectionLabel>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, margin: 0, color: "var(--text)" }}>{plant.name}</h1>
          </div>
        </div>
        <p style={{ color: "var(--text-dim)", maxWidth: 560, lineHeight: 1.6 }}>{plant.blurb}</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginTop: 20 }}>
          {[
            [Sprout, "Growing season", plant.growingSeason],
            [Droplets, "Water", plant.water],
            [Thermometer, "Temperature", plant.temp],
            [Leaf, "Soil", plant.soil],
          ].map(([Icon, label, val]) => (
            <Card key={label}>
              <Icon size={18} color="var(--accent-2)" />
              <div style={{ fontSize: 12, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 10 }}>{label}</div>
              <div style={{ color: "var(--text)", fontSize: 14.5, marginTop: 4, lineHeight: 1.4 }}>{val}</div>
            </Card>
          ))}
        </div>

        <Card style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Fertilizer</div>
          <div style={{ color: "var(--text)", fontSize: 14.5 }}>{plant.fertilizer}</div>
        </Card>

        <div style={{ marginTop: 28 }}>
          <SectionLabel>Life cycle</SectionLabel>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {plant.lifeCycle.map((stage, i) => (
              <span key={stage} style={{
                display: "flex", alignItems: "center", gap: 8, background: "var(--panel)",
                border: "1px solid var(--panel-border)", borderRadius: 999, padding: "8px 14px", fontSize: 13, color: "var(--text)",
              }}>
                {stage}{i < plant.lifeCycle.length - 1 && <ArrowRight size={12} color="var(--text-dim)" />}
              </span>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 32 }}>
          <SectionLabel>Common diseases</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            {diseases.map((d) => (
              <Card key={d.id} onClick={() => setDiseaseDetail(d)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontFamily: "'Fraunces', serif", fontSize: 18, color: "var(--text)" }}>{d.name}</strong>
                  <ChevronRight size={16} color="var(--text-dim)" />
                </div>
                <p style={{ color: "var(--text-dim)", fontSize: 13.5, marginTop: 8, marginBottom: 0 }}>{d.symptoms[0]}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionLabel>Plant library</SectionLabel>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, margin: "0 0 20px", color: "var(--text)" }}>Every crop, one place</h1>
      <div style={{
        display: "flex", alignItems: "center", gap: 10, background: "var(--panel)", border: "1px solid var(--panel-border)",
        borderRadius: 12, padding: "10px 14px", maxWidth: 360, marginBottom: 26,
      }}>
        <Search size={16} color="var(--text-dim)" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search plants..."
          style={{ background: "none", border: "none", outline: "none", color: "var(--text)", width: "100%", fontFamily: "inherit", fontSize: 14 }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
        {filtered.map((p) => (
          <Card key={p.id} onClick={() => setSelected(p.id)}>
            <div style={{ fontSize: 36 }}>{p.icon}</div>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, margin: "10px 0 4px", color: "var(--text)" }}>{p.name}</h3>
            <p style={{ color: "var(--text-dim)", fontSize: 13, margin: 0, lineHeight: 1.4 }}>{p.blurb}</p>
            <div style={{ marginTop: 12 }}><Pill tone="accent2">{diseasesForPlant(p.id).length} diseases</Pill></div>
          </Card>
        ))}
        {filtered.length === 0 && <p style={{ color: "var(--text-dim)" }}>No plants match "{query}".</p>}
      </div>
    </div>
  );
}

function LibraryPage() {
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(null);
  const all = Object.values(DISEASES);
  const filtered = all.filter((d) => {
    const plant = PLANTS.find((p) => p.id === d.plantId);
    const hay = `${d.name} ${plant?.name}`.toLowerCase();
    return hay.includes(query.toLowerCase());
  });

  if (detail) return <DiseaseDetail disease={detail} onBack={() => setDetail(null)} />;

  return (
    <div>
      <SectionLabel>Disease library</SectionLabel>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, margin: "0 0 20px", color: "var(--text)" }}>Look up any diagnosis</h1>
      <div style={{
        display: "flex", alignItems: "center", gap: 10, background: "var(--panel)", border: "1px solid var(--panel-border)",
        borderRadius: 12, padding: "10px 14px", maxWidth: 400, marginBottom: 26,
      }}>
        <Search size={16} color="var(--text-dim)" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by disease or plant..."
          style={{ background: "none", border: "none", outline: "none", color: "var(--text)", width: "100%", fontFamily: "inherit", fontSize: 14 }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
        {filtered.map((d) => {
          const plant = PLANTS.find((p) => p.id === d.plantId);
          return (
            <Card key={d.id} onClick={() => setDetail(d)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{plant?.icon} {plant?.name}</div>
                  <strong style={{ fontFamily: "'Fraunces', serif", fontSize: 18, color: "var(--text)" }}>{d.name}</strong>
                </div>
                <ChevronRight size={16} color="var(--text-dim)" />
              </div>
              <p style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 10, marginBottom: 0 }}>{d.symptoms[0]}</p>
            </Card>
          );
        })}
        {filtered.length === 0 && <p style={{ color: "var(--text-dim)" }}>No matches for "{query}".</p>}
      </div>
    </div>
  );
}

function DetectorPage() {
  const [image, setImage] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | scanning | done
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);
  const steps = ["Scanning leaf...", "Detecting patterns...", "Matching database..."];

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
    setStatus("idle"); setResult(null);
  }

  function analyze() {
    setStatus("scanning"); setStep(0); setResult(null);
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      if (i < steps.length) { setStep(i); return; }
      clearInterval(interval);
      const pool = Object.values(DISEASES);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const plant = PLANTS.find((p) => p.id === pick.plantId);
      const confidence = 90 + Math.floor(Math.random() * 8);
      setResult({ disease: pick, plant, confidence });
      setStatus("done");
    }, 850);
  }

  return (
    <div>
      <SectionLabel>Disease detector</SectionLabel>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, margin: "0 0 10px", color: "var(--text)" }}>Upload a leaf, get an answer</h1>
      <p style={{ color: "var(--text-dim)", maxWidth: 520, lineHeight: 1.6, marginBottom: 28 }}>
        This demo simulates detection using a small sample database instead of a live model —
        the interface is built so a real vision model can slot in later with no design changes.
      </p>

      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        <Card style={{ flex: "1 1 320px", textAlign: "center", padding: 30 }}>
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
            style={{
              border: "1.5px dashed var(--panel-border)", borderRadius: 14, padding: 30,
              cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
              minHeight: 220, justifyContent: "center",
            }}
          >
            {image ? (
              <img src={image} alt="Uploaded leaf" style={{ maxHeight: 180, borderRadius: 10, objectFit: "cover" }} />
            ) : (
              <>
                <Upload size={28} color="var(--accent-2)" />
                <div style={{ color: "var(--text)" }}>Drop your leaf image here</div>
                <div style={{ color: "var(--text-dim)", fontSize: 13 }}>or click to browse</div>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files?.[0])} />
          <button
            className="ll-btn-primary" style={{ marginTop: 18, width: "100%", justifyContent: "center" }}
            disabled={!image || status === "scanning"} onClick={analyze}
          >
            {status === "scanning" ? "Analyzing..." : "Analyze leaf"}
          </button>
        </Card>

        <Card style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300 }}>
          {status === "idle" && (
            <>
              <LeafScan size={140} />
              <p style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 14, textAlign: "center" }}>
                Your result will appear here once analysis finishes.
              </p>
            </>
          )}
          {status === "scanning" && (
            <>
              <LeafScan size={140} scanning />
              <p style={{ color: "var(--accent)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, marginTop: 14 }}>
                {steps[step]}
              </p>
            </>
          )}
          {status === "done" && result && (
            <div style={{ width: "100%" }}>
              <div style={{ textAlign: "center", marginBottom: 14 }}>
                <div style={{ fontSize: 30 }}>{result.plant?.icon}</div>
                <div style={{ color: "var(--text-dim)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 6 }}>Possible disease</div>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: 26, color: "var(--text)" }}>{result.disease.name}</div>
                <div style={{ marginTop: 8 }}>
                  <Pill tone="accent2"><Check size={12} /> {result.confidence}% confidence</Pill>
                </div>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                <div>
                  <div style={{ color: "var(--danger)", fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Top symptom</div>
                  <div style={{ color: "var(--text-dim)", fontSize: 13.5 }}>{result.disease.symptoms[0]}</div>
                </div>
                <div>
                  <div style={{ color: "var(--accent)", fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>First treatment step</div>
                  <div style={{ color: "var(--text-dim)", fontSize: 13.5 }}>{result.disease.treatment[0]}</div>
                </div>
              </div>
              <p style={{ fontSize: 11.5, color: "var(--text-dim)", opacity: 0.7, marginTop: 16, textAlign: "center" }}>
                Simulated result for demo purposes — not a real diagnosis.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function AssistantPage() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi, I'm your plant assistant. Ask me about watering, fertilizer, or a disease you're seeing." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  function send(text) {
    const q = (text ?? input).trim();
    if (!q) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { role: "bot", text: answerChat(q) }]);
      setTyping(false);
    }, 700 + Math.random() * 500);
  }

  return (
    <div>
      <SectionLabel>Plant assistant</SectionLabel>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, margin: "0 0 8px", color: "var(--text)" }}>Ask anything about your crops</h1>
      <p style={{ color: "var(--text-dim)", fontSize: 13, marginBottom: 20 }}>Demo assistant — answers are pre-written from a sample knowledge base.</p>

      <Card style={{ padding: 0, overflow: "hidden", maxWidth: 640 }}>
        <div style={{ height: 380, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {messages.map((m, i) => (
            <div key={i} style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "80%",
              background: m.role === "user" ? "var(--accent)" : "var(--bg-alt)",
              color: m.role === "user" ? "var(--bg)" : "var(--text)",
              borderRadius: 14, padding: "10px 14px", fontSize: 14, lineHeight: 1.5,
            }}>
              {m.text}
            </div>
          ))}
          {typing && (
            <div style={{ alignSelf: "flex-start", color: "var(--text-dim)", fontSize: 13, fontStyle: "italic" }}>Assistant is typing...</div>
          )}
          <div ref={endRef} />
        </div>
        <div style={{ borderTop: "1px solid var(--panel-border)", padding: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {CHAT_SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="ll-chip">{s}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ display: "flex", gap: 8 }}>
            <input
              value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question..."
              style={{
                flex: 1, background: "var(--bg-alt)", border: "1px solid var(--panel-border)", borderRadius: 10,
                padding: "10px 14px", color: "var(--text)", outline: "none", fontFamily: "inherit", fontSize: 14,
              }}
            />
            <button type="submit" className="ll-btn-primary" style={{ padding: "10px 16px" }}><Send size={16} /></button>
          </form>
        </div>
      </Card>
    </div>
  );
}

function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div>
      <SectionLabel>Contact</SectionLabel>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, margin: "0 0 26px", color: "var(--text)" }}>Get in touch</h1>
      <Card style={{ maxWidth: 440 }}>
        {sent ? (
          <div style={{ textAlign: "center", padding: "30px 0" }}>
            <Check size={30} color="var(--accent-2)" />
            <p style={{ color: "var(--text)", marginTop: 12 }}>Message sent. We'll get back to you soon.</p>
            <button className="ll-link-btn" onClick={() => setSent(false)}>Send another message</button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: "grid", gap: 12 }}>
            <input required placeholder="Your name" className="ll-input" />
            <input required type="email" placeholder="Your email" className="ll-input" />
            <textarea required placeholder="How can we help?" rows={4} className="ll-input" style={{ resize: "vertical" }} />
            <button type="submit" className="ll-btn-primary" style={{ justifyContent: "center" }}>Send message</button>
          </form>
        )}
      </Card>
    </div>
  );
}

/* ----------------------------------------------------------------------
   APP SHELL
---------------------------------------------------------------------- */

const NAV = [
  { id: "home", label: "Home" },
  { id: "plants", label: "Plants" },
  { id: "library", label: "Diseases" },
  { id: "detector", label: "Detector" },
  { id: "assistant", label: "Assistant" },
  { id: "contact", label: "Contact" },
];

export default function LeafLensAI() {
  const [theme, setTheme] = useState("dark");
  const [page, setPage] = useState("home");
  const [plantFocus, setPlantFocus] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [homeQuery, setHomeQuery] = useState("");

  function go(target, plantId = null) {
    setPage(target);
    setPlantFocus(plantId);
    setMenuOpen(false);
    window.scrollTo?.({ top: 0, behavior: "instant" });
  }

  function handleHomeSearch() {
    const match = PLANTS.find((p) => p.name.toLowerCase().includes(homeQuery.toLowerCase()));
    go("plants", match ? match.id : null);
  }

  return (
    <div data-theme={theme} className="ll-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

        .ll-root {
          --bg: #0A1B14; --bg-alt: #0F2419; --panel: rgba(255,255,255,0.045);
          --panel-border: rgba(255,255,255,0.09); --text: #F1EEE2; --text-dim: #9FB3A8;
          --accent: #D9A441; --accent-2: #8FBC94; --danger: #C1654B;
          font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text);
          min-height: 100vh; transition: background 0.3s ease, color 0.3s ease;
        }
        .ll-root[data-theme="light"] {
          --bg: #F6F5EF; --bg-alt: #EFEDE3; --panel: rgba(20,50,35,0.05);
          --panel-border: rgba(20,50,35,0.12); --text: #16281F; --text-dim: #55695D;
          --accent: #B9852C; --accent-2: #3F7E56; --danger: #A8412F;
        }
        .ll-root { background-image: radial-gradient(circle at 15% 0%, var(--bg-alt), var(--bg) 55%); }
        * { box-sizing: border-box; }
        .ll-card { transition: transform 0.18s ease, border-color 0.18s ease; }
        .ll-card:hover { transform: translateY(-2px); border-color: var(--accent-2); }
        .ll-ul { padding-left: 18px; margin: 0; color: var(--text-dim); font-size: 14px; line-height: 1.7; }
        .ll-btn-primary {
          display: inline-flex; align-items: center; gap: 8px; background: var(--accent); color: var(--bg);
          border: none; padding: 12px 20px; border-radius: 12px; font-weight: 600; cursor: pointer;
          font-family: inherit; font-size: 14px; transition: filter 0.15s ease;
        }
        .ll-btn-primary:hover { filter: brightness(1.08); }
        .ll-btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
        .ll-btn-ghost {
          display: inline-flex; align-items: center; gap: 8px; background: transparent; color: var(--text);
          border: 1px solid var(--panel-border); padding: 12px 20px; border-radius: 12px; font-weight: 500;
          cursor: pointer; font-family: inherit; font-size: 14px; transition: border-color 0.15s ease;
        }
        .ll-btn-ghost:hover { border-color: var(--accent-2); }
        .ll-link-btn {
          display: inline-flex; align-items: center; gap: 4px; background: none; border: none; color: var(--accent-2);
          cursor: pointer; font-family: inherit; font-size: 13px; padding: 0;
        }
        .ll-chip {
          background: var(--bg-alt); border: 1px solid var(--panel-border); color: var(--text-dim);
          border-radius: 999px; padding: 6px 12px; font-size: 12.5px; cursor: pointer; font-family: inherit;
          transition: color 0.15s ease, border-color 0.15s ease;
        }
        .ll-chip:hover { color: var(--text); border-color: var(--accent-2); }
        .ll-input {
          background: var(--bg-alt); border: 1px solid var(--panel-border); border-radius: 10px;
          padding: 11px 14px; color: var(--text); font-family: inherit; font-size: 14px; outline: none;
          width: 100%;
        }
        .ll-input:focus { border-color: var(--accent-2); }
        .ll-nav-link {
          background: none; border: none; color: var(--text-dim); font-family: inherit; font-size: 14px;
          cursor: pointer; padding: 8px 4px; position: relative;
        }
        .ll-nav-link.active { color: var(--text); font-weight: 600; }
        .ll-nav-link.active::after {
          content: ""; position: absolute; left: 0; right: 0; bottom: -2px; height: 2px; background: var(--accent);
          border-radius: 2px;
        }
        button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
        @media (max-width: 720px) {
          .ll-desktop-nav { display: none !important; }
        }
        @media (min-width: 721px) {
          .ll-mobile-menu { display: none !important; }
        }
      `}</style>

      <header style={{
        position: "sticky", top: 0, zIndex: 20, backdropFilter: "blur(12px)",
        background: theme === "dark" ? "rgba(10,27,20,0.75)" : "rgba(246,245,239,0.8)",
        borderBottom: "1px solid var(--panel-border)",
      }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div onClick={() => go("home")} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <Leaf size={20} color="var(--accent-2)" />
            <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 19, color: "var(--text)" }}>LeafLens</span>
          </div>

          <nav className="ll-desktop-nav" style={{ display: "flex", gap: 26 }}>
            {NAV.map((n) => (
              <button key={n.id} className={`ll-nav-link ${page === n.id ? "active" : ""}`} onClick={() => go(n.id)}>
                {n.label}
              </button>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="Toggle dark mode"
              style={{
                background: "var(--panel)", border: "1px solid var(--panel-border)", borderRadius: 10,
                width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
              }}
            >
              {theme === "dark" ? <Sun size={16} color="var(--accent)" /> : <Moon size={16} color="var(--accent)" />}
            </button>
            <button className="ll-mobile-menu" onClick={() => setMenuOpen((m) => !m)}
              style={{ background: "none", border: "none", cursor: "pointer" }}>
              {menuOpen ? <X size={22} color="var(--text)" /> : <Menu size={22} color="var(--text)" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="ll-mobile-menu" style={{ padding: "0 24px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            {NAV.map((n) => (
              <button key={n.id} className={`ll-nav-link ${page === n.id ? "active" : ""}`} style={{ textAlign: "left" }} onClick={() => go(n.id)}>
                {n.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "36px 24px 60px" }}>
        {page === "home" && <HomePage go={go} query={homeQuery} setQuery={setHomeQuery} onSearchSubmit={handleHomeSearch} />}
        {page === "plants" && <PlantsPage initialPlant={plantFocus} go={go} />}
        {page === "library" && <LibraryPage />}
        {page === "detector" && <DetectorPage />}
        {page === "assistant" && <AssistantPage />}
        {page === "contact" && <ContactPage />}
      </main>

      <footer style={{ borderTop: "1px solid var(--panel-border)", padding: "28px 24px", textAlign: "center", color: "var(--text-dim)", fontSize: 13 }}>
        © {new Date().getFullYear()} LeafLens AI — helping farmers grow smarter.
      </footer>
    </div>
  );
}
