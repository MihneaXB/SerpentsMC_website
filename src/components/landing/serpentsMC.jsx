import { useCallback, useEffect, useRef, useState } from 'react'
import {useNavigate} from 'react-router-dom'
import './serpentsMC.css'
import StreetGlide from '../../pages/streetGlide.jsx'

const isTouch = typeof window !== 'undefined' && window.matchMedia('(hover:none)').matches

function SerpentsMC() {
    const [open, setOpen] = useState(isTouch)
    const [mcHovered, setMcHovered] = useState(isTouch)
    const [soundOn, setSoundOn] = useState(false)
    const closeTimer = useRef(null)
    const videoRef = useRef(null)
    const interacted = useRef(false)

    const navigate = useNavigate()

    const handleOpen = useCallback(() => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current)
        }

        setOpen(true)
    }, [])

    const handleLeaveRoot = useCallback(() => {
        if (isTouch) {
            return
        }

        closeTimer.current = setTimeout(() => {
            setOpen(false)
        }, 260)
    }, [])

    const handleMcHover = () => {
        if (isTouch) {
            return
        }

        setMcHovered(true)
    }

    const handleMcLeave = () => {
        if (isTouch) {
            return
        }

        setMcHovered(false)
        setSoundOn(false)
    }

    useEffect(() => {
        const mark = () => {
            interacted.current = true
        }

        window.addEventListener('pointerdown', mark, { once: true })
        window.addEventListener('keydown', mark, { once: true })

        return () => {
            window.removeEventListener('pointerdown', mark)
            window.removeEventListener('keydown', mark)
        }
    }, [])

    useEffect(() => {
        if (!mcHovered) {
            return
        }

        const video = videoRef.current

        if (!video) {
            return
        }

        video.currentTime = 0
        video.muted = !interacted.current

        video.play().then(() => {
            setSoundOn(!video.muted)
        }).catch(() => {
            video.muted = true
            setSoundOn(false)
            video.play().catch(() => {})
        })
    }, [mcHovered])

    const toggleSound = () => {
        const video = videoRef.current

        if (!video) {
            return
        }

        video.muted = !video.muted
        setSoundOn(!video.muted)
    }

    useEffect(() => {
        return () => {
            if (closeTimer.current) {
                clearTimeout(closeTimer.current)
            }
        }
    }, [])

    useEffect(() => {
        if(isTouch){
            return
        }

        const updateScrollLock = () => {
            if (window.scrollY <= 5 && !open) {
                document.body.style.overflow = 'hidden'
            } else {
                document.body.style.overflow = ''
            }
        }

        const preventScroll = (event) => {
            if (window.scrollY <= 5 && !open) {
                event.preventDefault()
            }
        }

        updateScrollLock()

        window.addEventListener('scroll', updateScrollLock)

        window.addEventListener('wheel', preventScroll, {
            passive: false
        })

        return () => {
            document.body.style.overflow = ''

            window.removeEventListener(
                'scroll',
                updateScrollLock
            )

            window.removeEventListener(
                'wheel',
                preventScroll
            )
        }

    }, [open])

    const handleScroll = (targetId) => {
        const element = document.getElementById(targetId)

        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        }
    }

    return (
        <div className={`app ${open ? 'open' : ''}`} onMouseLeave={handleLeaveRoot}>
            {/* ==================== MAIN SPLIT ==================== */}

            <main className="split">

                {/* ==================== MC PANEL ==================== */}

                <section className={`panel mc ${mcHovered ? 'mc-hovered' : ''}`} onMouseEnter={handleMcHover} onMouseLeave={handleMcLeave}>

                    <div className="mc-video">
                        {mcHovered && (
                            <video
                                ref={videoRef}
                                src="/video.mp4"
                                loop
                                playsInline
                                preload="auto"
                                disablePictureInPicture
                            />
                        )}
                    </div>

                    <div className="mc-video-overlay"></div>

                    {mcHovered && (
                        <button
                            type="button"
                            className="btn ghost sound-btn"
                            style={{ position: 'absolute', right: 24, bottom: 24, zIndex: 5 }}
                            onClick={toggleSound}
                        >
                            {soundOn ? 'Oprește sunetul' : 'Pornește sunetul'}
                        </button>
                    )}

                    <div className="mc-title">
                        <img
                            className="mc-title-logo"
                            src="/Serpents_MC_logo.png"
                            alt="Serpents MC logo"
                        />

                        <h1 className="hero">
                            SERPENTS
                            <br/>

                            <span className="accent">
            MC
        </span>
                        </h1>
                    </div>

                    <p className="lede">
                        God Forgives
                        Serpent's Don't!
                    </p>

                    <div className="stats">

                        <div>
                            <b>3</b>
                            <span>chaptere</span>
                        </div>

                        <div>
                            <b>1</b>
                            <span>an pe asfalt</span>
                        </div>

                    </div>

                    <nav className="mc-nav">

                        <button onClick={() => handleScroll('members')}>
                            Membri
                        </button>

                    </nav>

                </section>

                {/* ==================== CENTER SEAM ==================== */}

                <div className="seam" onMouseEnter={handleOpen}>
                    <div className="medallion">
                        <img src="/Serpents_MC_logo.png" alt="Serpents MC logo" width="100%" />
                    </div>
                </div>

                {/* ==================== BUSINESS PANEL ==================== */}

                <section className="panel biz">

                    <h1 className="hero business-title">
                        AFACERILE
                        <br />
                        CLUBULUI
                    </h1>

                    <div className="cards">

                        {/* GUN SHOP */}

                        <div className="card">

                            <div className="glyph">
                                ✦
                            </div>

                            <div>

                                <h3>
                                    Serpents Gun Shop
                                </h3>

                                <div className="meta">
                                    Gun Shop · Luni–Duminică · 00:00-23:59
                                </div>

                                <p>
                                    Arme de calitate, echipamente premium,
                                    selecție de încredere, servicii profesionale.
                                </p>

                                <nav className="tattoo-nav">
                                    <button className="link" onClick={() => navigate('/gun-shop')}>
                                        Catalog →
                                    </button>

                                    <button
                                        className="link"
                                        onClick={() => window.open('https://discord.gg/csAMTMZVKf', '_blank', 'noopener,noreferrer')}
                                    >
                                        Angajează-te →
                                    </button>
                                </nav>

                            </div>

                        </div>

                        {/* OTHER BUSINESS */}

                        <div className="card">

                            <div className="glyph">
                                ♪
                            </div>

                            <div>

                                <h3>
                                    Tequi-la-la
                                </h3>

                                <div className="meta">
                                    Nightclub · Vineri–Duminică · 22:00–05:00
                                </div>

                                <p>
                                    Muzică live și bar!
                                </p>

                                <button className="link" onClick={() => navigate('/inchiriaza')}>
                                    Rezervă clubul pentru evenimentul tau →
                                </button>

                            </div>

                        </div>

                    </div>

                </section>

            </main>

            <section id="members" className="info-section">
                <div className="info-content">
                    <span className="eyebrow">Serpents MC</span>

                    <h2>Membri</h2>

                    <p>
                        Clubul nostru este format din oameni uniți de aceeași
                        pasiune și de aceleași principii.
                    </p>

                    <div className="members-grid">
                        <div className="member-card">
                            <div className="member-photo">
                                <img src="/assets/oscar.png" alt="Oscar"/>
                            </div>
                            <h3>Oscar</h3>
                            <div className="role">Secretary</div>
                            <div className="contact">
                                <span>000-0092</span>
                                <a className="link" href="https://discord.com/users/269147696894312450"
                                   target="_blank"  rel="noopener noreferrer">vladonsky@fplayt.ro</a>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="" alt="Stas"/>
                            </div>
                            <h3>Stas</h3>
                            <div className="role">Treasurer</div>
                            <div className="contact">
                                <span>333-2455</span>
                                <a className="link" href="https://discord.com/users/938474341853720668"
                                   target="_blank"  rel="noopener noreferrer">mdstas@fplayt.ro</a>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="" alt="Valiza"/>
                            </div>
                            <h3>Valiză</h3>
                            <div className="role">Enforcer</div>
                            <div className="contact">
                                <span>733-6594</span>
                                <a className="link" href="https://discord.com/users/1153993331886534656"
                                   target="_blank"  rel="noopener noreferrer">ericz_11@fplayt.ro</a>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="/assets/svabu.png" alt="Șvabu"/>
                            </div>
                            <h3>Șvabu</h3>
                            <div className="role">Enforcer</div>
                            <div className="contact">
                                <span>450-3973</span>
                                <a className="link" href="https://discord.com/users/710475177405841571"
                                   target="_blank"  rel="noopener noreferrer">svabu38071@fplayt.ro</a>
                            </div>
                        </div>

                        <div className="member-card">
                            <div className="member-photo">
                                <img src="/assets/mino.png" alt="Mino"/>
                            </div>
                            <h3>Mino</h3>
                            <div className="role">Road Captain</div>
                            <div className="contact">
                                <span>062-8469</span>
                                <a className="link" href="https://discord.com/users/1391728292003975178"
                                   target="_blank"  rel="noopener noreferrer">mino_fpt@fplayt.ro</a>
                            </div>
                        </div>
                    </div>

                    <div className="events-cta">
                        <span className="eyebrow">Arhivă</span>
                        <h3>Evenimente trecute</h3>
                        <p>
                            Fiecare ride-out, petrecere sau strângere lasă urme. Aruncă
                            un ochi peste tot ce a făcut clubul până acum.
                        </p>
                        <button className="btn" onClick={() => navigate('/events')}>
                            Vezi evenimentele →
                        </button>
                    </div>
                </div>
            </section>

            <StreetGlide />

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

export default SerpentsMC