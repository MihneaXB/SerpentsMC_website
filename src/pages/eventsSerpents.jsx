import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import NextEvent, { eventEnd } from "./nextEvent";
import { fetchEvents } from "../lib/events";
import { TZ } from "../lib/tz";
import "./eventsSerpents.css";
import "./lightbox.css";

const EVENTS = [
];

const cardFromApi = (e) => ({
    ...e,
    date: new Date(e.startsAt)
        .toLocaleDateString("ro-RO", { timeZone: TZ, day: "2-digit", month: "long", year: "numeric" })
        .replace(/\s(\p{Ll})/u, (_, c) => ` ${c.toUpperCase()}`),
    gallery: e.gallery ?? [],
});

// momentul de start, folosit la sortare (evenimentele fără startsAt ajung la sfârșit)
const startOf = (e) => (e.startsAt ? Date.parse(e.startsAt) : 0);

// ---------- imagine mărită (lightbox) ----------

function Lightbox({ images, index, title, onClose, onChange }) {
    const total = images.length;

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                onClose();
            } else if (e.key === "ArrowRight") {
                onChange((index + 1) % total);
            } else if (e.key === "ArrowLeft") {
                onChange((index - 1 + total) % total);
            }
        };

        const previousOverflow = document.body.style.overflow;

        window.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = previousOverflow;
        };
    }, [index, total, onClose, onChange]);

    return createPortal(
        <div
            className="lb"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <button type="button" className="lb-btn lb-close" onClick={onClose} aria-label="Închide" autoFocus>
                ×
            </button>

            {total > 1 && (
                <button
                    type="button"
                    className="lb-btn lb-prev"
                    onClick={() => onChange((index - 1 + total) % total)}
                    aria-label="Poza anterioară"
                >
                    ‹
                </button>
            )}

            <figure className="lb-figure">
                <img src={images[index]} alt={`${title} - imagine ${index + 1}`} />

                <figcaption className="lb-caption">
                    {title}
                    {total > 1 && ` · ${index + 1} / ${total}`}
                </figcaption>
            </figure>

            {total > 1 && (
                <button
                    type="button"
                    className="lb-btn lb-next"
                    onClick={() => onChange((index + 1) % total)}
                    aria-label="Poza următoare"
                >
                    ›
                </button>
            )}
        </div>,
        document.body
    );
}

// ---------- card ----------

function EventCard({ event, onOpen }) {
    const navigate = useNavigate();
    const isExternal = /^https?:\/\//.test(event.link ?? "");

    // afișul e prima imagine, urmat de pozele din eveniment
    const images = [event.poster, ...(event.gallery ?? [])].filter(Boolean);
    const galleryOffset = event.poster ? 1 : 0;

    const activate = (handler) => ({
        role: "button",
        tabIndex: 0,
        onClick: handler,
        onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handler();
            }
        },
    });

    return (
        <article className="event-card">
            <div className="event-poster">
                <img
                    src={event.poster}
                    alt={`Afiș ${event.title}`}
                    {...activate(() => onOpen(images, 0, event.title))}
                />
            </div>

            <div className="event-caption">
                <div className="event-caption-date">{event.date}</div>
                <div className="event-caption-title">{event.title}</div>
            </div>

            <div className="event-overlay">
                <div className="event-overlay-eyebrow">{event.location}</div>
                <div className="event-overlay-title">{event.title}</div>
                <div className="event-overlay-meta">{event.date}</div>
                <p className="event-overlay-desc">{event.description}</p>

                {event.link && (
                    isExternal ? (
                        <a
                            className="event-link"
                            href={event.link}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {event.linkLabel || "Vezi detalii"} →
                        </a>
                    ) : (
                        <button
                            type="button"
                            className="event-link"
                            onClick={() => navigate(event.link)}
                        >
                            {event.linkLabel || "Vezi detalii"} →
                        </button>
                    )
                )}

                {event.poster && (
                    <button
                        type="button"
                        className="event-link"
                        onClick={() => onOpen(images, 0, event.title)}
                    >
                        Mărește afișul →
                    </button>
                )}

                <div className="event-gallery">
                    {(event.gallery ?? []).map((src, i) => (
                        <img
                            key={i}
                            src={src}
                            alt={`${event.title} - poza ${i + 1}`}
                            {...activate(() => onOpen(images, i + galleryOffset, event.title))}
                        />
                    ))}
                </div>
            </div>
        </article>
    );
}

export default function EventsSerpents() {
    const [added, setAdded] = useState([]);
    const [lightbox, setLightbox] = useState(null); // { images, index, title }

    useEffect(() => {
        fetchEvents().then(setAdded).catch(() => {});
    }, []);

    const openLightbox = useCallback(
        (images, index, title) => setLightbox({ images, index, title }),
        []
    );

    const closeLightbox = useCallback(() => setLightbox(null), []);

    const changeLightbox = useCallback(
        (index) => setLightbox((current) => (current ? { ...current, index } : current)),
        []
    );

    const now = Date.now();

    const upcoming = added.filter((e) => eventEnd(e) > now);
    const [nextEvent = null, ...others] = upcoming;

    // cele mai recente primele
    const pastEvents = [
        ...EVENTS,
        ...added.filter((e) => eventEnd(e) <= now).map(cardFromApi),
    ].sort((a, b) => startOf(b) - startOf(a));

    return (
        <section className="events-page">
            <div className="events-main">
                <button type="button" className="events-back" onClick={() => window.history.back()}>
                    ← Înapoi
                </button>

                <div className="events-head">
                    <div className="events-eyebrow">Serpents MC · Arhivă</div>
                    <h1 className="events-title">
                        EVENIMENTE <span className="events-accent">TRECUTE</span>
                    </h1>
                    <p className="events-lede">
                        Fiecare ieșire, petrecere și strângere lasă urme. Treci cu mouse-ul
                        peste un afiș ca să vezi poze și detalii de la eveniment.
                    </p>
                </div>

                <div className="events-grid">
                    {pastEvents.map((event) => (
                        <EventCard key={event.id} event={event} onOpen={openLightbox} />
                    ))}
                </div>
            </div>

            <footer className="site-footer">
                <div className="footer-line"></div>

                <div className="footer-content">
                    <div className="footer-brand">
                        <span className="footer-mark">◆</span>
                        <span>SERPENTS MC</span>
                    </div>

                    <div className="footer-credit">
                        <span className="footer-label">WEBSITE BY</span>
                        <span className="footer-author">MIHNEA GALUSCA</span>
                    </div>

                    <div className="footer-copy">
                        © {new Date().getFullYear()} Serpents MC x Mino. Toate drepturile rezervate.
                    </div>
                </div>
            </footer>

            {lightbox && (
                <Lightbox
                    images={lightbox.images}
                    index={lightbox.index}
                    title={lightbox.title}
                    onClose={closeLightbox}
                    onChange={changeLightbox}
                />
            )}
        </section>
    );
}