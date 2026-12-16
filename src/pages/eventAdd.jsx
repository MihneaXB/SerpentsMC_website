import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchEvents } from "../lib/events";
import { bucharestToIso, isoToBucharest, TZ } from "../lib/tz";
import { LEGACY_EVENTS } from "../lib/legacyEvents";
import "./eventAdd.css";

const MAX_FILE_MB = 5;          // afiș și hartă
const MAX_GALLERY_FILE_MB = 15; // poze din timpul evenimentului
const MAX_GALLERY = 12;
const LEGACY_FLAG = "serpents-legacy-events-imported";

const EMPTY = {
    title: "",
    startsLocal: "",
    endsLocal: "",
    location: "",
    description: "",
    link: "",
    linkLabel: "",
    programText: "",
    rulesText: "",
    prizesText: "",
    bringText: "",
    poster: "",
    mapImage: "",
};

const lines = (text) =>
    text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

// "18:00 | Primire" sau "18:00 Primire"
const parseProgram = (text) =>
    lines(text).map((line) => {
        const m = line.match(/^(\d{1,2}[:.]\d{2})\s*[|\-–]?\s*(.+)$/);
        return m ? { time: m[1].replace(".", ":"), text: m[2].trim() } : { time: "", text: line };
    });

const programToText = (program) =>
    (program ?? []).map((s) => (s.time ? `${s.time} | ${s.text}` : s.text)).join("\n");

const slugify = (s) =>
    s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

// ---------- evenimentele vechi, scrise în cod ----------

const MONTHS = {
    ianuarie: 1, februarie: 2, martie: 3, aprilie: 4, mai: 5, iunie: 6,
    iulie: 7, august: 8, septembrie: 9, octombrie: 10, noiembrie: 11, decembrie: 12,
};

const pad2 = (n) => String(n).padStart(2, "0");

const stripDiacritics = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// transformă un eveniment vechi ("date": "14 Iunie 2026") în formatul din admin
function legacyToEvent(legacy) {
    const m = stripDiacritics(String(legacy.date ?? "").toLowerCase()).match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
    const month = m && MONTHS[m[2]];

    if (!month) {
        return null;
    }

    return {
        id: String(legacy.id).replace(/_/g, "-"),
        title: (legacy.title ?? "").trim(),
        // ora reală nu era salvată: o punem provizoriu la 20:00, o corectezi la „Modifică"
        startsAt: bucharestToIso(`${m[3]}-${pad2(month)}-${pad2(Number(m[1]))}T20:00`),
        endsAt: null,
        location: (legacy.location ?? "").trim(),
        description: (legacy.description ?? "").trim(),
        poster: legacy.poster ?? "",
        mapImage: "",
        gallery: legacy.gallery ?? [],
        link: legacy.link ?? "",
        linkLabel: legacy.linkLabel ?? "",
        program: [],
        rules: [],
        prizes: [],
        bring: [],
    };
}

async function api(path, key, options = {}) {
    const res = await fetch(path, {
        ...options,
        headers: { "x-admin-key": key, ...(options.headers ?? {}) },
    });

    if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || "Cererea a eșuat.");
    }

    return res.json().catch(() => null);
}

async function uploadImage(key, file, maxMb = MAX_FILE_MB) {
    if (file.size > maxMb * 1024 * 1024) {
        throw new Error(`Imaginea „${file.name}” are peste ${maxMb} MB.`);
    }

    const body = new FormData();
    body.append("file", file);

    const { url } = await api("/api/upload", key, { method: "POST", body });

    return url;
}

// copiază o imagine veche din public/eventsIMG pe server, ca să fie tratată ca una încărcată din admin
async function copyStaticImage(key, url, cache, maxMb = MAX_FILE_MB) {
    if (!url || !url.startsWith("/eventsIMG/")) {
        return url;
    }

    if (cache.has(url)) {
        return cache.get(url);
    }

    const res = await fetch(url);
    const blob = res.ok ? await res.blob() : null;

    // dacă fișierul lipsește, site-ul poate răspunde cu pagina principală (text/html)
    if (!blob || !blob.type.startsWith("image/")) {
        throw new Error(`imaginea ${url} nu există pe site`);
    }

    const file = new File([blob], url.split("/").pop(), { type: blob.type });
    const uploaded = await uploadImage(key, file, maxMb);

    cache.set(url, uploaded);

    return uploaded;
}

// miniatură pentru o poză nouă, încă neîncărcată pe server
function NewThumb({ file, onRemove }) {
    const [url, setUrl] = useState("");

    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    return (
        <div className="adm-thumb new">
            {url && <img src={url} alt={file.name} />}

            <button type="button" onClick={onRemove} aria-label={`Scoate ${file.name}`}>
                ×
            </button>
        </div>
    );
}

// previzualizare pentru afiș / hartă: imaginea salvată deja sau fișierul nou ales
function ImagePreview({ url, file }) {
    const [objectUrl, setObjectUrl] = useState("");

    useEffect(() => {
        if (!file) {
            setObjectUrl("");
            return undefined;
        }

        const created = URL.createObjectURL(file);
        setObjectUrl(created);

        return () => URL.revokeObjectURL(created);
    }, [file]);

    const src = file ? objectUrl : url;

    if (!src) {
        return null;
    }

    const image = <img src={src} alt={file ? file.name : "Imagine curentă"} />;

    return (
        <div className={`adm-thumb large${file ? " new" : ""}`}>
            {file ? (
                image
            ) : (
                <a href={url} target="_blank" rel="noopener noreferrer" title="Deschide imaginea întreagă">
                    {image}
                </a>
            )}
        </div>
    );
}

// ---------- panou ----------

function Panel({ adminKey }) {
    const [events, setEvents] = useState([]);
    const [form, setForm] = useState(EMPTY);
    const [editingId, setEditingId] = useState(null);
    const [posterFile, setPosterFile] = useState(null);
    const [mapFile, setMapFile] = useState(null);
    const [galleryUrls, setGalleryUrls] = useState([]);   // poze deja salvate
    const [galleryFiles, setGalleryFiles] = useState([]); // poze noi, de încărcat
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState("");
    const [error, setError] = useState("");
    const [ok, setOk] = useState("");
    const [loaded, setLoaded] = useState(false);
    const [legacyDone, setLegacyDone] = useState(() => {
        try {
            return localStorage.getItem(LEGACY_FLAG) === "1";
        } catch {
            return false;
        }
    });

    const reload = useCallback(
        () =>
            fetchEvents()
                .then((list) => {
                    setEvents(list);
                    setLoaded(true);
                })
                .catch(() => setError("Nu am putut încărca evenimentele.")),
        []
    );

    useEffect(() => {
        reload();
    }, [reload]);

    const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

    function reset() {
        setForm(EMPTY);
        setEditingId(null);
        setPosterFile(null);
        setMapFile(null);
        setGalleryUrls([]);
        setGalleryFiles([]);
    }

    function startEdit(ev) {
        setEditingId(ev.id);
        setPosterFile(null);
        setMapFile(null);
        setGalleryUrls(ev.gallery ?? []);
        setGalleryFiles([]);
        setOk("");
        setError("");
        setForm({
            title: ev.title ?? "",
            startsLocal: isoToBucharest(ev.startsAt),
            endsLocal: ev.endsAt ? isoToBucharest(ev.endsAt) : "",
            location: ev.location ?? "",
            description: ev.description ?? "",
            link: ev.link ?? "",
            linkLabel: ev.linkLabel ?? "",
            programText: programToText(ev.program),
            rulesText: (ev.rules ?? []).join("\n"),
            prizesText: (ev.prizes ?? []).join("\n"),
            bringText: (ev.bring ?? []).join("\n"),
            poster: ev.poster ?? "",
            mapImage: ev.mapImage ?? "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // ---------- galerie ----------

    function addGalleryFiles(e) {
        const picked = Array.from(e.target.files ?? []);

        e.target.value = ""; // permite alegerea ulterioară a aceluiași fișier

        if (!picked.length) {
            return;
        }

        const room = Math.max(0, MAX_GALLERY - galleryUrls.length - galleryFiles.length);

        if (picked.length > room) {
            setError(`Galeria poate avea cel mult ${MAX_GALLERY} poze.`);
        }

        setGalleryFiles((prev) => [...prev, ...picked.slice(0, room)]);
    }

    const removeSavedPhoto = (index) =>
        setGalleryUrls((prev) => prev.filter((_, i) => i !== index));

    const removeNewPhoto = (index) =>
        setGalleryFiles((prev) => prev.filter((_, i) => i !== index));

    async function submit(e) {
        e.preventDefault();
        setError("");
        setOk("");

        if (!form.title.trim() || !form.startsLocal) {
            setError("Titlul și data de start sunt obligatorii.");
            return;
        }

        if (!form.poster && !posterFile) {
            setError("Adaugă un afiș.");
            return;
        }

        const startsAt = bucharestToIso(form.startsLocal);
        const endsAt = form.endsLocal ? bucharestToIso(form.endsLocal) : null;

        if (endsAt && new Date(endsAt) <= new Date(startsAt)) {
            setError("Sfârșitul trebuie să fie după start.");
            return;
        }

        setBusy(true);

        try {
            setProgress("Se încarcă afișul…");
            const poster = posterFile ? await uploadImage(adminKey, posterFile) : form.poster;
            const mapImage = mapFile ? await uploadImage(adminKey, mapFile) : form.mapImage;

            // pozele noi se încarcă pe rând; cele vechi rămân la început
            const uploaded = [];

            for (let i = 0; i < galleryFiles.length; i++) {
                setProgress(`Se încarcă pozele din eveniment (${i + 1}/${galleryFiles.length})…`);
                uploaded.push(await uploadImage(adminKey, galleryFiles[i], MAX_GALLERY_FILE_MB));
            }

            setProgress("Se salvează evenimentul…");

            const event = {
                id: editingId ?? `${slugify(form.title)}-${form.startsLocal.slice(0, 10)}`,
                title: form.title.trim(),
                startsAt,
                endsAt,
                location: form.location.trim(),
                description: form.description.trim(),
                poster,
                mapImage,
                gallery: [...galleryUrls, ...uploaded],
                link: form.link.trim(),
                linkLabel: form.linkLabel.trim(),
                program: parseProgram(form.programText),
                rules: lines(form.rulesText),
                prizes: lines(form.prizesText),
                bring: lines(form.bringText),
            };

            await api(`/api/events/${encodeURIComponent(event.id)}`, adminKey, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(event),
            });

            setOk(editingId ? "Eveniment actualizat." : "Eveniment publicat.");
            reset();
            await reload();
        } catch (err) {
            setError(err.message || "Nu am putut salva evenimentul.");
        } finally {
            setBusy(false);
            setProgress("");
        }
    }

    async function remove(ev) {
        if (!window.confirm(`Ștergi evenimentul „${ev.title}”?`)) return;

        try {
            await api(`/api/events/${encodeURIComponent(ev.id)}`, adminKey, { method: "DELETE" });
        } catch {
            setError("Nu am putut șterge evenimentul.");
            return;
        }

        if (editingId === ev.id) reset();
        setOk("Eveniment șters.");
        reload();
    }

    // ---------- import evenimente vechi ----------

    const pendingLegacy = LEGACY_EVENTS
        .map(legacyToEvent)
        .filter((ev) => ev && !events.some((existing) => existing.id === ev.id));

    async function importLegacy() {
        const list = pendingLegacy;

        if (!window.confirm(`Imporți ${list.length} evenimente vechi? Ora lor e provizorie (20:00), o poți corecta la „Modifică".`)) {
            return;
        }

        setBusy(true);
        setError("");
        setOk("");

        let done = 0;
        const skipped = [];
        const warnings = [];
        const imageCache = new Map();

        try {
            for (const ev of list) {
                // verificăm local, ca să știm exact ce lipsește și la ce eveniment
                const missing = !ev.title
                    ? "titlul"
                    : !ev.poster
                        ? "afișul"
                        : Number.isNaN(Date.parse(ev.startsAt))
                            ? "data de start"
                            : null;

                if (missing) {
                    skipped.push(`„${ev.title || ev.id}”: lipsește ${missing}`);
                    continue;
                }

                setProgress(`Se importă ${done + skipped.length + 1}/${list.length}…`);

                try {
                    setProgress(`Se importă ${done + skipped.length + 1}/${list.length} (se copiază imaginile)…`);

                    const poster = await copyStaticImage(adminKey, ev.poster, imageCache);

                    // pozele lipsă din galerie nu opresc importul, doar se omit
                    const gallery = [];

                    for (const photo of ev.gallery ?? []) {
                        try {
                            gallery.push(await copyStaticImage(adminKey, photo, imageCache, MAX_GALLERY_FILE_MB));
                        } catch (photoError) {
                            warnings.push(`„${ev.title}”: ${photoError.message}`);
                        }
                    }

                    await api(`/api/events/${encodeURIComponent(ev.id)}`, adminKey, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ ...ev, poster, gallery }),
                    });
                } catch (err) {
                    console.error("Import eșuat pentru evenimentul:", ev, err);
                    throw new Error(`la „${ev.title}” (${ev.id}): ${err.message}`);
                }

                done++;
            }

            if (skipped.length === 0) {
                try {
                    localStorage.setItem(LEGACY_FLAG, "1");
                } catch {
                    // ignorăm
                }

                setLegacyDone(true);
            }

            setOk(`${done} evenimente importate. Le poți modifica acum ca pe oricare altul.`);

            if (skipped.length || warnings.length) {
                setError(
                    [
                        skipped.length ? `${skipped.length} sărite: ${skipped.join("; ")}` : "",
                        warnings.length ? `Poze omise: ${warnings.join("; ")}` : "",
                    ]
                        .filter(Boolean)
                        .join(" | ")
                );
            }
        } catch (err) {
            setError(`Import oprit după ${done} evenimente, ${err.message}`);
        } finally {
            setBusy(false);
            setProgress("");
            await reload();
        }
    }

    const photoCount = galleryUrls.length + galleryFiles.length;

    return (
        <main className="adm">
            <header className="adm-head">
                <h1>Administrare evenimente</h1>
            </header>

            <form className="adm-card" onSubmit={submit}>
                <h2>{editingId ? "Modifică evenimentul" : "Eveniment nou"}</h2>

                <label>
                    Titlu *
                    <input value={form.title} onChange={set("title")} required />
                </label>

                <div className="adm-row">
                    <label>
                        Start * (ora României)
                        <input type="datetime-local" value={form.startsLocal} onChange={set("startsLocal")} required />
                    </label>

                    <label>
                        Sfârșit (opțional, altfel 3 ore)
                        <input type="datetime-local" value={form.endsLocal} onChange={set("endsLocal")} />
                    </label>
                </div>

                <label>
                    Locație
                    <input value={form.location} onChange={set("location")} />
                </label>

                <label>
                    Descriere
                    <textarea rows={4} value={form.description} onChange={set("description")} />
                </label>

                <div className="adm-row">
                    <label>
                        Afiș * {form.poster && !posterFile && <small>(există unul, alege altul ca să îl înlocuiești)</small>}
                        <input type="file" accept="image/*" onChange={(e) => setPosterFile(e.target.files[0] ?? null)} />
                    </label>

                    <label>
                        Imagine hartă (opțional)
                        <input type="file" accept="image/*" onChange={(e) => setMapFile(e.target.files[0] ?? null)} />
                    </label>
                </div>

                {(form.poster || posterFile || form.mapImage || mapFile) && (
                    <div className="adm-row">
                        <div className="adm-preview">
                            {(form.poster || posterFile) && (
                                <>
                                    <small>{posterFile ? "Afiș nou (se salvează la apăsarea butonului)" : "Afiș actual"}</small>
                                    <ImagePreview url={form.poster} file={posterFile} />
                                </>
                            )}
                        </div>

                        <div className="adm-preview">
                            {(form.mapImage || mapFile) && (
                                <>
                                    <small>{mapFile ? "Hartă nouă (se salvează la apăsarea butonului)" : "Hartă actuală"}</small>
                                    <ImagePreview url={form.mapImage} file={mapFile} />

                                    {!mapFile && (
                                        <button
                                            type="button"
                                            className="adm-btn ghost"
                                            onClick={() => setForm((f) => ({ ...f, mapImage: "" }))}
                                        >
                                            Elimină harta
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div className="adm-gallery">
                    <label>
                        Poze din timpul evenimentului{" "}
                        <small>({photoCount}/{MAX_GALLERY}, max {MAX_GALLERY_FILE_MB} MB fiecare)</small>
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={photoCount >= MAX_GALLERY}
                            onChange={addGalleryFiles}
                        />
                    </label>

                    {photoCount === 0 && (
                        <small>Nu există încă poze salvate pentru acest eveniment.</small>
                    )}

                    {photoCount > 0 && (
                        <div className="adm-thumbs">
                            {galleryUrls.map((url, i) => (
                                <div className="adm-thumb" key={`saved-${i}-${url}`}>
                                    <img src={url} alt={`Poza ${i + 1}`} loading="lazy" />

                                    <button type="button" onClick={() => removeSavedPhoto(i)} aria-label={`Șterge poza ${i + 1}`}>
                                        ×
                                    </button>
                                </div>
                            ))}

                            {galleryFiles.map((file, i) => (
                                <NewThumb
                                    key={`new-${i}-${file.name}-${file.size}`}
                                    file={file}
                                    onRemove={() => removeNewPhoto(i)}
                                />
                            ))}
                        </div>
                    )}

                    {galleryFiles.length > 0 && (
                        <small>Conturul verde marchează pozele noi, care se încarcă la salvare.</small>
                    )}
                </div>

                <div className="adm-row">
                    <label>
                        Link eveniment (ex. Discord)
                        <input type="url" value={form.link} onChange={set("link")} placeholder="https://" />
                    </label>

                    <label>
                        Text buton link
                        <input value={form.linkLabel} onChange={set("linkLabel")} placeholder="Vezi pe Discord" />
                    </label>
                </div>

                <label>
                    Program <small>(câte un rând: 18:00 | Primirea participanților)</small>
                    <textarea rows={4} value={form.programText} onChange={set("programText")} />
                </label>

                <div className="adm-row three">
                    <label>
                        Reguli <small>(un rând = o regulă)</small>
                        <textarea rows={4} value={form.rulesText} onChange={set("rulesText")} />
                    </label>

                    <label>
                        Premii
                        <textarea rows={4} value={form.prizesText} onChange={set("prizesText")} />
                    </label>

                    <label>
                        Ce să aduci
                        <textarea rows={4} value={form.bringText} onChange={set("bringText")} />
                    </label>
                </div>

                {error && <p className="adm-error">{error}</p>}
                {ok && <p className="adm-ok">{ok}</p>}
                {progress && <p className="adm-progress">{progress}</p>}

                <div className="adm-actions">
                    <button type="submit" className="adm-btn" disabled={busy}>
                        {busy ? "Se salvează…" : editingId ? "Salvează modificările" : "Publică evenimentul"}
                    </button>

                    {editingId && (
                        <button type="button" className="adm-btn ghost" onClick={reset}>Renunță</button>
                    )}
                </div>
            </form>

            {loaded && !legacyDone && pendingLegacy.length > 0 && (
                <section className="adm-card">
                    <h2>Evenimente vechi ({pendingLegacy.length})</h2>

                    <p>
                        Aceste evenimente sunt scrise direct în codul site-ului, deci nu pot fi
                        modificate de aici. Importă-le o singură dată; după aceea apar în lista de
                        mai jos și le poți edita sau șterge ca pe oricare altul.
                    </p>

                    {progress && <p className="adm-progress">{progress}</p>}

                    <div className="adm-actions">
                        <button type="button" className="adm-btn" onClick={importLegacy} disabled={busy}>
                            {busy ? "Se importă…" : `Importă toate (${pendingLegacy.length})`}
                        </button>
                    </div>
                </section>
            )}

            <section className="adm-card">
                <h2>Evenimente ({events.length})</h2>

                {events.length === 0 && <p>Nu ai adăugat niciun eveniment încă.</p>}

                <ul className="adm-list">
                    {[...events].reverse().map((ev) => (
                        <li key={ev.id}>
                            <div>
                                <b>{ev.title}</b>
                                <span>
                                    {new Date(ev.startsAt).toLocaleString("ro-RO", {
                                        timeZone: TZ,
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    })}
                                    {ev.gallery?.length > 0 && ` · ${ev.gallery.length} poze`}
                                </span>
                            </div>

                            <div className="adm-actions">
                                <button type="button" className="adm-btn ghost" onClick={() => startEdit(ev)}>Modifică</button>
                                <button type="button" className="adm-btn danger" onClick={() => remove(ev)}>Șterge</button>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}

// ---------- pagina (acces doar cu link secret: /admin-evenimente?k=CHEIA) ----------

export default function AdminEvents() {
    const [params] = useSearchParams();
    const key = params.get("k");

    const [state, setState] = useState("checking"); // checking | denied | ok

    useEffect(() => {
        const meta = document.createElement("meta");
        meta.name = "robots";
        meta.content = "noindex,nofollow";
        document.head.appendChild(meta);

        return () => meta.remove();
    }, []);

    useEffect(() => {
        if (!key) {
            setState("denied");
            return;
        }

        fetch("/api/admin/check", { headers: { "x-admin-key": key } })
            .then((res) => setState(res.ok ? "ok" : "denied"))
            .catch(() => setState("denied"));
    }, [key]);

    if (state === "checking") return null;

    if (state === "denied") {
        return (
            <main className="adm">
                <p className="adm-card">Pagina nu există sau linkul nu este valid.</p>
            </main>
        );
    }

    return <Panel adminKey={key} />;
}
