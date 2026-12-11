import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchEvents } from "../lib/events";
import { bucharestToIso, isoToBucharest, TZ } from "../lib/tz";
import "./eventAdd.css";

const MAX_FILE_MB = 5;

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

async function uploadImage(key, file) {
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
        throw new Error(`Imaginea „${file.name}” are peste ${MAX_FILE_MB} MB.`);
    }

    const body = new FormData();
    body.append("file", file);

    const { url } = await api("/api/upload", key, { method: "POST", body });

    return url;
}

// ---------- panou ----------

function Panel({ adminKey }) {
    const [events, setEvents] = useState([]);
    const [form, setForm] = useState(EMPTY);
    const [editingId, setEditingId] = useState(null);
    const [posterFile, setPosterFile] = useState(null);
    const [mapFile, setMapFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [ok, setOk] = useState("");

    const reload = useCallback(
        () => fetchEvents().then(setEvents).catch(() => setError("Nu am putut încărca evenimentele.")),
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
    }

    function startEdit(ev) {
        setEditingId(ev.id);
        setPosterFile(null);
        setMapFile(null);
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
            const poster = posterFile ? await uploadImage(adminKey, posterFile) : form.poster;
            const mapImage = mapFile ? await uploadImage(adminKey, mapFile) : form.mapImage;

            const event = {
                id: editingId ?? `${slugify(form.title)}-${form.startsLocal.slice(0, 10)}`,
                title: form.title.trim(),
                startsAt,
                endsAt,
                location: form.location.trim(),
                description: form.description.trim(),
                poster,
                mapImage,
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

                <div className="adm-actions">
                    <button type="submit" className="adm-btn" disabled={busy}>
                        {busy ? "Se salvează…" : editingId ? "Salvează modificările" : "Publică evenimentul"}
                    </button>

                    {editingId && (
                        <button type="button" className="adm-btn ghost" onClick={reset}>Renunță</button>
                    )}
                </div>
            </form>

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
