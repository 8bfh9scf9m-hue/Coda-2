"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { APP_NAME, COUNTRIES, CURRENCIES, DEFAULT_SHOW_MINUTES } from "@/lib/config";

const STORAGE_KEY = "coda_gigs_v1";
const CURRENCY_KEY = "coda_currency_v1";

type Gig = {
  id: string;
  artist: string;
  artistImage: string;
  venue: string;
  city: string;
  country: string;
  date: string;
  price: number;
  minutes: number;
};

type ArtistResult = { name: string; image: string; fans: number };

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function emptyForm() {
  return { artist: "", artistImage: "", venue: "", city: "", country: "United Kingdom", date: "", price: "", hours: 2, mins: 30 };
}

function initial(name: string) {
  return (name.trim()[0] || "?").toUpperCase();
}

export default function LoggerApp() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState("");

  const [artistOpen, setArtistOpen] = useState(false);
  const [artistResults, setArtistResults] = useState<ArtistResult[]>([]);
  const [searching, setSearching] = useState(false);
  const artistRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sym = currency.symbol;

  function fmt(n: number, decimals = 0) {
    return n.toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setGigs(JSON.parse(raw));
      const cur = localStorage.getItem(CURRENCY_KEY);
      if (cur) {
        const found = CURRENCIES.find((c) => c.code === cur);
        if (found) setCurrency(found);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(gigs)); } catch {}
  }, [gigs, loaded]);

  function changeCurrency(code: string) {
    const found = CURRENCIES.find((c) => c.code === code);
    if (found) {
      setCurrency(found);
      try { localStorage.setItem(CURRENCY_KEY, code); } catch {}
    }
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (artistRef.current && !artistRef.current.contains(e.target as Node)) setArtistOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = form.artist.trim();
    if (q.length < 2) {
      setArtistResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const r = await fetch(`/api/artists?q=${encodeURIComponent(q)}`);
        const data = await r.json();
        setArtistResults(data.artists || []);
      } catch {
        setArtistResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [form.artist]);

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function pickArtist(a: ArtistResult) {
    setForm((f) => ({ ...f, artist: a.name, artistImage: a.image || "" }));
    setArtistOpen(false);
  }

  function stepDuration(unit: "hours" | "mins", dir: 1 | -1) {
    setForm((f) => {
      if (unit === "hours") return { ...f, hours: Math.min(12, Math.max(0, f.hours + dir)) };
      let next = f.mins + dir * 5;
      if (next < 0) next = 0;
      if (next > 55) next = 55;
      return { ...f, mins: next };
    });
  }

  function addGig() {
    if (!form.artist.trim()) { setError("Add the artist you saw."); return; }
    if (!form.date) { setError("Add the date of the show."); return; }
    const totalMins = form.hours * 60 + form.mins;
    const gig: Gig = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      artist: form.artist.trim(),
      artistImage: form.artistImage,
      venue: form.venue.trim(),
      city: form.city.trim(),
      country: form.country,
      date: form.date,
      price: form.price ? Math.max(0, parseFloat(form.price)) || 0 : 0,
      minutes: totalMins > 0 ? totalMins : DEFAULT_SHOW_MINUTES,
    };
    setGigs((prev) => [gig, ...prev]);
    setForm(emptyForm());
    setError("");
    setShowForm(false);
  }

  function removeGig(id: string) { setGigs((prev) => prev.filter((g) => g.id !== id)); }
  function clearAll() { if (confirm("Clear your whole gig history? This can't be undone.")) setGigs([]); }

  // ---- core stats ----
  const totalShows = gigs.length;
  const uniqueArtists = new Set(gigs.map((g) => g.artist.toLowerCase())).size;
  const uniqueCities = new Set(gigs.filter((g) => g.city).map((g) => g.city.toLowerCase())).size;
  const totalSpend = gigs.reduce((s, g) => s + g.price, 0);
  const totalHours = gigs.reduce((s, g) => s + g.minutes, 0) / 60;

  // ---- wrapped: most-seen artist, top venue, busiest year, priciest gig ----
  const wrapped = useMemo(() => {
    if (gigs.length === 0) return null;

    const artistCount = new Map<string, { count: number; image: string }>();
    for (const g of gigs) {
      const key = g.artist;
      const cur = artistCount.get(key) || { count: 0, image: g.artistImage };
      cur.count += 1;
      if (!cur.image && g.artistImage) cur.image = g.artistImage;
      artistCount.set(key, cur);
    }
    let topArtist = { name: "", count: 0, image: "" };
    for (const [name, v] of artistCount) {
      if (v.count > topArtist.count) topArtist = { name, count: v.count, image: v.image };
    }

    const venueCount = new Map<string, number>();
    for (const g of gigs) if (g.venue) venueCount.set(g.venue, (venueCount.get(g.venue) || 0) + 1);
    let topVenue = { name: "", count: 0 };
    for (const [name, count] of venueCount) if (count > topVenue.count) topVenue = { name, count };

    const yearCount = new Map<string, number>();
    for (const g of gigs) {
      const y = (g.date || "").slice(0, 4);
      if (y) yearCount.set(y, (yearCount.get(y) || 0) + 1);
    }
    let topYear = { year: "", count: 0 };
    for (const [year, count] of yearCount) if (count > topYear.count) topYear = { year, count };

    let priciest = gigs[0];
    for (const g of gigs) if (g.price > priciest.price) priciest = g;

    return { topArtist, topVenue, topYear, priciest };
  }, [gigs]);

  // ---- logged artists (with photo + count) ----
  const loggedArtists = useMemo(() => {
    const map = new Map<string, { count: number; image: string }>();
    for (const g of gigs) {
      const cur = map.get(g.artist) || { count: 0, image: g.artistImage };
      cur.count += 1;
      if (!cur.image && g.artistImage) cur.image = g.artistImage;
      map.set(g.artist, cur);
    }
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.count - a.count);
  }, [gigs]);

  const passport = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const g of gigs) {
      if (!g.country) continue;
      if (!map.has(g.country)) map.set(g.country, new Set());
      if (g.city) map.get(g.country)!.add(g.city);
    }
    return Array.from(map.entries())
      .map(([country, cities]) => ({ country, cities: Array.from(cities).sort() }))
      .sort((a, b) => a.country.localeCompare(b.country));
  }, [gigs]);

  const sortedGigs = useMemo(() => [...gigs].sort((a, b) => (a.date < b.date ? 1 : -1)), [gigs]);

  function dateParts(d: string) {
    const dt = new Date(d + "T00:00:00");
    if (isNaN(dt.getTime())) return { day: "--", mon: "", yr: "" };
    return { day: String(dt.getDate()), mon: MONTHS[dt.getMonth()], yr: String(dt.getFullYear()) };
  }

  return (
    <div className="wrap">
      <div className="topbar">
        <Link href="/" className="wordmark-link">
          <span className="wordmark">{APP_NAME}<span className="dot">.</span></span>
        </Link>
        <div className="currency-pick">
          <label>Currency</label>
          <select value={currency.code} onChange={(e) => changeCurrency(e.target.value)}>
            {CURRENCIES.map((c) => (<option key={c.code} value={c.code}>{c.label}</option>))}
          </select>
        </div>
      </div>

      <div className="app-head">
        <h1>Your gigs</h1>
        {!showForm && <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Log a gig</button>}
      </div>

      {showForm && (
        <div className="form-card">
          <div className="form-grid">
            <div className="field full artist-wrap" ref={artistRef}>
              <label>Artist *</label>
              <input
                value={form.artist}
                placeholder="Search any artist…"
                onChange={(e) => { update("artist", e.target.value); update("artistImage", ""); setArtistOpen(true); }}
                onFocus={() => setArtistOpen(true)}
              />
              {artistOpen && form.artist.trim().length >= 2 && (
                <div className="artist-results">
                  {searching && <div className="artist-status">Searching…</div>}
                  {!searching && artistResults.map((a, i) => (
                    <button key={`${a.name}-${i}`} className="artist-opt" onClick={() => pickArtist(a)}>
                      {a.image ? (
                        <img className="artist-photo" src={a.image} alt="" />
                      ) : (
                        <span className="artist-photo placeholder">{initial(a.name)}</span>
                      )}
                      <span className="ao-name">{a.name}</span>
                    </button>
                  ))}
                  <button className="artist-opt" onClick={() => setArtistOpen(false)}>
                    <span className="artist-photo placeholder">+</span>
                    <span className="add-new">Use “{form.artist.trim()}” as typed</span>
                  </button>
                </div>
              )}
            </div>

            <div className="field full">
              <label>Venue</label>
              <input value={form.venue} placeholder="e.g. The O2" onChange={(e) => update("venue", e.target.value)} />
            </div>
            <div className="field">
              <label>City</label>
              <input value={form.city} placeholder="e.g. London" onChange={(e) => update("city", e.target.value)} />
            </div>
            <div className="field">
              <label>Country</label>
              <select value={form.country} onChange={(e) => update("country", e.target.value)}>
                {COUNTRIES.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </div>
            <div className="field">
              <label>Date *</label>
              <input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} />
            </div>
            <div className="field">
              <label>Ticket price ({sym})</label>
              <input type="number" min="0" value={form.price} placeholder="0" onChange={(e) => update("price", e.target.value)} />
            </div>
            <div className="field full">
              <label>How long was the show?</label>
              <div className="duration-row">
                <div className="duration-unit">
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("hours", -1)} aria-label="Fewer hours">−</button>
                  <div className="stepper-val"><span className="n">{form.hours}</span><span className="u">hours</span></div>
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("hours", 1)} aria-label="More hours">+</button>
                </div>
                <div className="duration-unit">
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("mins", -1)} aria-label="Fewer minutes">−</button>
                  <div className="stepper-val"><span className="n">{form.mins}</span><span className="u">mins</span></div>
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("mins", 1)} aria-label="More minutes">+</button>
                </div>
              </div>
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="form-actions">
            <button className="btn btn-primary" onClick={addGig}>Save gig</button>
            <button className="btn btn-ghost" onClick={() => { setShowForm(false); setForm(emptyForm()); setError(""); }}>Cancel</button>
          </div>
        </div>
      )}

      {totalShows > 0 && (
        <div className="stat-card">
          <div className="stat-eyebrow">Your live music life</div>
          <div className="stat-hero">
            <div className="num">{fmt(totalShows)}</div>
            <div className="word">{totalShows === 1 ? "Show" : "Shows"}</div>
          </div>
          <div className="stat-row">
            <div className="stat-box"><div className="v">{fmt(uniqueArtists)}</div><div className="l">Artists</div></div>
            <div className="stat-box"><div className="v">{fmt(uniqueCities)}</div><div className="l">Cities</div></div>
            <div className="stat-box"><div className="v">{fmt(totalHours)}</div><div className="l">Hours</div></div>
            <div className="stat-box"><div className="v">{sym}{fmt(totalSpend)}</div><div className="l">Spent</div></div>
          </div>
          <div className="share-hint">📸 screenshot this to share your stats</div>
        </div>
      )}

      {wrapped && (
        <>
          <div className="section-head"><h2>Your Coda</h2><span className="count">the highlights</span></div>
          <div className="wrapped">
            <div className="wrap-tile feature-artist">
              {wrapped.topArtist.image ? (
                <img className="wrap-artist-photo" src={wrapped.topArtist.image} alt="" />
              ) : (
                <span className="wrap-artist-photo placeholder">{initial(wrapped.topArtist.name)}</span>
              )}
              <div>
                <div className="wrap-label">Most-seen artist</div>
                <div className="wrap-value">{wrapped.topArtist.name || "—"}</div>
                <div className="wrap-sub">{wrapped.topArtist.count} {wrapped.topArtist.count === 1 ? "show" : "shows"}</div>
              </div>
            </div>
            <div className="wrap-tile">
              <div className="wrap-label">Top venue</div>
              <div className="wrap-value">{wrapped.topVenue.name || "—"}</div>
              <div className="wrap-sub">{wrapped.topVenue.count > 0 ? `${wrapped.topVenue.count} ${wrapped.topVenue.count === 1 ? "show" : "shows"}` : "add venues to see this"}</div>
            </div>
            <div className="wrap-tile">
              <div className="wrap-label">Busiest year</div>
              <div className="wrap-value">{wrapped.topYear.year || "—"}</div>
              <div className="wrap-sub">{wrapped.topYear.count > 0 ? `${wrapped.topYear.count} ${wrapped.topYear.count === 1 ? "show" : "shows"}` : ""}</div>
            </div>
            <div className="wrap-tile">
              <div className="wrap-label">Priciest ticket</div>
              <div className="wrap-value">{sym}{fmt(wrapped.priciest.price)}</div>
              <div className="wrap-sub">{wrapped.priciest.artist}</div>
            </div>
            <div className="wrap-tile">
              <div className="wrap-label">Total time live</div>
              <div className="wrap-value">{fmt(totalHours)} hrs</div>
              <div className="wrap-sub">across {totalShows} {totalShows === 1 ? "show" : "shows"}</div>
            </div>
          </div>
        </>
      )}

      {loggedArtists.length > 0 && (
        <>
          <div className="section-head"><h2>Artists you've seen</h2><span className="count">{loggedArtists.length}</span></div>
          <div className="artists-strip">
            {loggedArtists.map((a) => (
              <div className="artist-chip" key={a.name}>
                {a.image ? (
                  <img className="artist-chip-photo" src={a.image} alt="" />
                ) : (
                  <span className="artist-chip-photo placeholder">{initial(a.name)}</span>
                )}
                <span className="artist-chip-name">{a.name}</span>
                {a.count > 1 && <span className="artist-chip-count">×{a.count}</span>}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="section-head"><h2>Passport</h2><span className="count">{passport.length} {passport.length === 1 ? "country" : "countries"}</span></div>
      {passport.length === 0 ? (
        <div className="empty-block">
          <div className="empty-block-icon">🌍</div>
          <div className="empty-block-text">Your passport is empty for now. Add a gig with a city and country, and the places you've seen shows will appear here.</div>
        </div>
      ) : (
        <div className="passport">
          {passport.map((p) => (
            <div className="country-block" key={p.country}>
              <div className="country-name"><span>{p.country}</span><span className="n">{p.cities.length || "—"} {p.cities.length === 1 ? "city" : "cities"}</span></div>
              {p.cities.length > 0 && <div className="city-stamps">{p.cities.map((c) => (<span className="stamp" key={c}>{c}</span>))}</div>}
            </div>
          ))}
        </div>
      )}

      <div className="section-head"><h2>History</h2>{totalShows > 0 ? <button className="clear-btn" onClick={clearAll}>Clear all</button> : <span className="count">none yet</span>}</div>
      {totalShows === 0 ? (
        <div className="empty-block">
          <div className="empty-block-icon">🎟️</div>
          <div className="empty-block-text">No gigs logged yet. Hit “Log a gig” above to add your first one.</div>
        </div>
      ) : (
        <div className="tickets">
          {sortedGigs.map((g) => {
            const d = dateParts(g.date);
            const meta = [g.venue, g.city, g.country].filter(Boolean).join(" · ");
            return (
              <div className="ticket" key={g.id}>
                {g.artistImage ? (
                  <img className="ticket-art" src={g.artistImage} alt="" />
                ) : (
                  <span className="ticket-art placeholder">{initial(g.artist)}</span>
                )}
                <div className="ticket-body">
                  <div className="ticket-artist">{g.artist}</div>
                  <div className="ticket-meta">{meta || "No location added"}</div>
                  <div className="ticket-date">{d.day} {d.mon} {d.yr}</div>
                </div>
                {g.price > 0 && <div className="ticket-price">{sym}{fmt(g.price)}</div>}
                <button className="ticket-remove" onClick={() => removeGig(g.id)} aria-label="Remove gig">×</button>
              </div>
            );
          })}
        </div>
      )}

      <div className="footer">{APP_NAME} · saved to this browser. Artist data from Deezer.</div>
    </div>
  );
}
