    import { useState } from 'react'
    import { useNavigate } from 'react-router-dom'
    import './angajareGun.css'

    const PHOTOS = [
        {
            id: 'gunshop',
            src: '/assets/grup.png',
            label: 'Serpents Gun Shop',
            caption: 'Aici ne găsești',
        },
        {
            id: 'harta',
            src: '/assets/locatie.png',
            label: 'Locația',
            caption: 'Serpents MC Gun Shop · Sandy Shores',
        },
    ]

    function PhotoCard({ photo }) {
        const [failed, setFailed] = useState(false)

        return (
            <figure className="hire-photo">
                {failed ? (
                    <div className="hire-photo-empty">{photo.label}</div>
                ) : (
                    <a
                        className="hire-photo-link"
                        href={photo.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Deschide poza: ${photo.label}`}
                    >
                        <img
                            src={photo.src}
                            alt={photo.label}
                            loading="lazy"
                            onError={() => setFailed(true)}
                        />
                    </a>
                )}

                <figcaption>
                    <span className="hire-photo-label">{photo.label}</span>
                    <span className="hire-photo-caption">{photo.caption}</span>
                </figcaption>
            </figure>
        )
    }

    export default function Angajare() {
        const navigate = useNavigate()

        return (
            <div className="hire-page">
                <div className="hire-main">
                    <button type="button" className="hire-back" onClick={() => navigate('/')}>
                        ← Înapoi
                    </button>

                    <div className="hire-head">
                        <div className="hire-eyebrow">Serpents Gun Shop · Angajări</div>

                        <h1 className="hire-title">
                            Pentru mai multe detalii
                            <br/>
                            <span className="hire-accent">te așteptăm la afacere</span>
                        </h1>

                        <p className="hire-lede">
                            Ne găsești în Sandy Shores, deschis non-stop. Treci pe la
                            noi și vorbim față în față despre post.
                        </p>
                    </div>

                    <div className="hire-grid">
                        {PHOTOS.map((photo) => (
                            <PhotoCard key={photo.id} photo={photo} />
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
            </div>
        )
    }
