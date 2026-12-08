import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import "./rentTequila.css"

const WEEKDAY_RATE = 50000;
const WEEKEND_RATE = 50000;
const CLEANING_FEE = 5000;
const MIN_HOURS = 2;
const MAX_HOURS = 10;

const DAY_NAMES = [
    "Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă",
];

function isWeekendDate(dateStr) {
    if (!dateStr) return false;
    const day = new Date(`${dateStr}T00:00:00`).getDay(); // 0=Dum ... 6=Sâm
    return day === 0 || day === 5 || day === 6; // Vin, Sâm, Dum
}

function addHours(timeStr, hours) {
    if (!timeStr) return null;
    const [h, m] = timeStr.split(":").map(Number);
    const total = h * 60 + m + hours * 60;
    const endH = Math.floor((total / 60) % 24);
    const endM = total % 60;
    const overflowDays = Math.floor(total / (24 * 60));
    return {
        label: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
        nextDay: overflowDays > 0,
    };
}

export default function RentTequila({ onSubmit }) {
    const navigate = useNavigate();
    const [date, setDate] = useState("");
    const [startTime, setStartTime] = useState("22:00");
    const [hours, setHours] = useState(4);
    const [submitted, setSubmitted] = useState(false);

    const weekend = isWeekendDate(date);
    const ratePerHour = weekend ? WEEKEND_RATE : WEEKDAY_RATE;
    const subtotal = ratePerHour * hours;
    const total = subtotal + CLEANING_FEE;

    const dayLabel = date
        ? DAY_NAMES[new Date(`${date}T00:00:00`).getDay()]
        : null;

    const end = useMemo(() => addHours(startTime, hours), [startTime, hours]);

    const canSubmit = Boolean(date) && Boolean(startTime) && hours >= MIN_HOURS;

    function clampHours(next) {
        setHours(Math.min(MAX_HOURS, Math.max(MIN_HOURS, next)));
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (!canSubmit) return;

        const booking = {
            venue: "Tequi-la-la",
            date,
            startTime,
            hours,
            endTime: end?.label ?? null,
            endsNextDay: end?.nextDay ?? false,
            ratePerHour,
            cleaningFee: CLEANING_FEE,
            total,
        };

        setSubmitted(true);
        onSubmit?.(booking);
    }

    return (
        <section className="rent-page">
            <div className="rent-main">
                <button className="back-link" onClick={() => navigate('/')}>
                    ← Inapoi
                </button>
                <div className="rent-head">
                    <div className="rent-eyebrow">Tequi-la-la · Evenimente private</div>
                    <h1 className="rent-title">
                        ÎNCHIRIAZĂ <span className="rent-accent">CLUBUL</span>
                    </h1>
                    <p className="rent-lede">
                        Petrecere privată, lansare, aniversare — clubul e al tău pentru
                        câte ore ai nevoie. Alege data, ora de început și durata, iar
                        totalul se calculează pe loc.
                    </p>
                </div>

                <form className="rent-grid" onSubmit={handleSubmit}>
                    {/* ------- FORM ------- */}
                    <div className="rent-form">
                        <label className="rent-field">
                            <span className="rent-field-label">Data evenimentului</span>
                            <input
                                type="date"
                                value={date}
                                min={new Date().toISOString().slice(0, 10)}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    setSubmitted(false);
                                }}
                                required
                            />
                            {dayLabel && (
                                <span className="rent-field-hint">
                    {dayLabel} · tarif {weekend ? "weekend" : "săptămână"}
                  </span>
                            )}
                        </label>

                        <label className="rent-field">
                            <span className="rent-field-label">Ora de început</span>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => {
                                    setStartTime(e.target.value);
                                    setSubmitted(false);
                                }}
                                required
                            />
                        </label>

                        <div className="rent-field">
                <span className="rent-field-label">
                  Durată închiriere ({MIN_HOURS}–{MAX_HOURS} ore)
                </span>
                            <div className="rent-stepper">
                                <button
                                    type="button"
                                    onClick={() => {
                                        clampHours(hours - 1);
                                        setSubmitted(false);
                                    }}
                                    disabled={hours <= MIN_HOURS}
                                    aria-label="Scade o oră"
                                >
                                    –
                                </button>
                                <span className="rent-stepper-value">
                    {hours} <small>ore</small>
                  </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        clampHours(hours + 1);
                                        setSubmitted(false);
                                    }}
                                    disabled={hours >= MAX_HOURS}
                                    aria-label="Adaugă o oră"
                                >
                                    +
                                </button>
                            </div>
                            {end && (
                                <span className="rent-field-hint">
                    {startTime} – {end.label}
                                    {end.nextDay ? " (a doua zi)" : ""}
                  </span>
                            )}
                        </div>
                    </div>

                    {/* ------- SUMMARY ------- */}
                    <aside className="rent-summary">
                        <div className="rent-summary-eyebrow">Rezumat rezervare</div>

                        <dl className="rent-summary-rows">
                            <div>
                                <dt>Tarif / oră</dt>
                                <dd>{ratePerHour} RON</dd>
                            </div>
                            <div>
                                <dt>Ore închiriate</dt>
                                <dd>× {hours}</dd>
                            </div>
                            <div>
                                <dt>Subtotal</dt>
                                <dd>{subtotal} RON</dd>
                            </div>
                            <div>
                                <dt>Taxă curățenie</dt>
                                <dd>{CLEANING_FEE} RON</dd>
                            </div>
                        </dl>

                        <div className="rent-summary-total">
                            <span>Total de plată</span>
                            <strong>{total} RON</strong>
                        </div>

                        <button
                            type="submit"
                            className={`rent-btn ${submitted ? 'is-done' : ''}`}
                            disabled={!canSubmit || submitted}
                            aria-label={submitted ? 'Cerere trimisă' : 'Trimite cerere de rezervare'}
                        >
                            {submitted ? (
                                <svg className="rent-check" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                'Trimite cerere de rezervare'
                            )}
                        </button>

                        {submitted && (
                            <p className="rent-confirm" role="status">
                                Te așteptăm la locație pentru detaliile finale
                            </p>
                        )}

                        <p className="rent-note">
                            Prețul e orientativ; disponibilitatea se confirmă manual pentru
                            fiecare cerere.
                        </p>
                    </aside>
                </form>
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
        </section>
    );
}