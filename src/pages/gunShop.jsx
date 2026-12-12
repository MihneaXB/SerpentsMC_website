import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './gunShop.css'

const CATEGORIES = [
    { id: 'toate', label: 'Toate' },
    { id: 'arme', label: 'Arme' },
    { id: 'haine', label: 'Haine' },
]

const PRODUCTS = [
    { id: 'p1', cat: 'arme', label: 'Briceag', price: 10000, license: false, src: '/shop/briceag.png' },
    { id: 'p2', cat: 'arme', label: 'Baioneta', price: 10000, license: false, src: '/shop/baioneta.png' },
    { id: 'p3', cat: 'arme', label: 'Maceta', price: 10000, license: false, src: '/shop/macheta.png' },
    { id: 'p4', cat: 'arme', label: 'Topor de lupta', price: 10000, license: false, src: '/shop/topor_lupta.png' },
    { id: 'p5', cat: 'arme', label: 'Rozeta', price: 10000, license: false, src: '/shop/rozeta.png' },
    { id: 'p6', cat: 'arme', label: 'Ciocan', price: 10000, license: false, src: '/shop/ciocan.png' },
    { id: 'p7', cat: 'arme', label: 'Bata Metalica', price: 10000, license: false, src: '/shop/bata.png' },
    { id: 'p8', cat: 'haine', label: 'BeanieX Helmet Black', price: 5000, license: false, src: '/shop/casca.png' },
    { id: 'p9', cat: 'haine', label: 'Black Balaclava', price: 480, license: false, src: '/shop/balaclava.png' },
    { id: 'p10', cat: 'haine', label: 'Heavy Vest', price: 3800, license: false, src: '/shop/vesta.png' },
    { id: 'p11', cat: 'haine', label: 'Manusa Atacant Neagra', price: 13800, license: false, src: '/shop/manusa_atacant.png' },
    { id: 'p12', cat: 'haine', label: 'Manusa Atacant Alba', price: 13800, license: false, src: '/shop/manusa_jefuitor.png' },
    { id: 'p13', cat: 'haine', label: 'Geaca Ploaie', price: 680, license: false, src: '/shop/geaca.png' },
    { id: 'p14', cat: 'haine', label: 'Bluza Scafandru', price: 1099, license: false, src: '/shop/top_scafandru.png' },
    { id: 'p15', cat: 'haine', label: 'Pantaloni Scafandru', price: 1099, license: false, src: '/shop/bottom_scafandru.png' },
    { id: 'p16', cat: 'haine', label: 'Papuci Scafandru', price: 1500, license: false, src: '/shop/labe_scafandru.png' },
    { id: 'p17', cat: 'haine', label: 'Bocanci', price: 8500, license: false, src: '/shop/bocanci.png' },
]

const money = (n) => `${n.toLocaleString('ro-RO')} lei`

function GunShop() {
    const navigate = useNavigate()

    const [category, setCategory] = useState('toate')
    const [query, setQuery] = useState('')
    const [sizes, setSizes] = useState({})
    const [cart, setCart] = useState([])

    const [nume, setNume] = useState('')
    const [telefon, setTelefon] = useState('')
    const [mesaj, setMesaj] = useState('')
    const [iban, setIban] = useState('')
    const [errors, setErrors] = useState({})
    const [submitted, setSubmitted] = useState(false)

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        return PRODUCTS.filter(
            (p) => (category === 'toate' || p.cat === category) &&
                (!q || p.label.toLowerCase().includes(q))
        )
    }, [category, query])

    const lines = cart.map((l) => ({ ...l, product: PRODUCTS.find((p) => p.id === l.id) }))
    const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
    const count = lines.reduce((sum, l) => sum + l.qty, 0)
    const needsLicense = lines.some((l) => l.product.license)

    const addToCart = (product) => {
        const size = product.sizes ? sizes[product.id] : null

        if (product.sizes && !size) {
            setErrors((e) => ({ ...e, [product.id]: 'Alege marimea' }))
            return
        }

        setErrors((e) => ({ ...e, [product.id]: undefined }))

        const key = `${product.id}-${size ?? ''}`
        setCart((prev) => {
            const found = prev.find((l) => l.key === key)
            if (found) {
                return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
            }
            return [...prev, { key, id: product.id, size, qty: 1 }]
        })
    }

    const changeQty = (key, delta) => {
        setCart((prev) =>
            prev
                .map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l))
                .filter((l) => l.qty > 0)
        )
    }

    const validate = () => {
        const next = {}

        if (!cart.length) next.cart = 'Adauga cel putin un produs in cos'
        if (!nume.trim()) next.nume = 'Introdu numele tau'
        if (!telefon.replace(/\D/g, '')) next.telefon = 'Introdu un numar de telefon'
        if (!/^\d{1,8}$/.test(iban)) next.iban = 'IBAN-ul'

        setErrors(next)
        return Object.keys(next).length === 0
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (!validate()) return

        try {
            const res = await fetch('/api/comanda', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nume, telefon, mesaj, total, iban,
                    produse: lines.map((l) => ({
                        produs: l.product.label,
                        marime: l.size,
                        cantitate: l.qty,
                    })),
                }),
            })
            if (!res.ok) throw new Error()
            setSubmitted(true)
        // } catch {
        //     setErrors({ cart: 'Comanda nu a putut fi trimisă. Încearcă din nou.' })
        // }
        } catch (e) {
            console.error('Eroare fetch bot:', e, '| BOT_URL =', process.env.BOT_URL)
            res.status(502).json({ error: 'Nu m-am putut conecta la bot' })
        }
    }

    if (submitted) {
        return (
            <div className="shop-page">
                <div className="booking-confirm">
                    <div className="eyebrow">Serpents Gunshop</div>

                    <h1 className="hero small">
                        Comanda a fost
                        <br/>
                        <span className="accent">trimisa</span>
                    </h1>

                    <p className="lede">
                        Te sunam la {telefon} ca sa confirmam comanda de {money(total)}.
                        Multumim, {nume}.
                        {needsLicense && ' Armele de foc se predau doar pe baza permisului valabil.'}
                    </p>

                    <button className="btn ghost" onClick={() => navigate('/')}>
                        ← Inapoi la pagina principala
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="shop-page">
            <div className="booking-main">
                <button className="back-link" onClick={() => navigate('/')}>
                    ← Inapoi
                </button>

                <div className="booking-head">
                    <div className="eyebrow">Serpents Gunshop</div>

                    <h1 className="hero small">
                        Arme si
                        <br/>
                        <span className="accent">echipament</span>
                    </h1>

                    <p className="lede">
                        Alege produsele, adauga-le in cos si lasa-ne numele si
                        numarul tau. Te sunam pentru confirmare si ridicare.
                    </p>
                </div>

                <div className="shop-toolbar">
                    <div className="shop-filters" role="tablist">
                        {CATEGORIES.map((c) => (
                            <button
                                type="button"
                                key={c.id}
                                role="tab"
                                aria-selected={category === c.id}
                                className={`shop-filter ${category === c.id ? 'active' : ''}`}
                                onClick={() => setCategory(c.id)}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>

                    <input
                        className="shop-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cauta un produs"
                        aria-label="Cauta un produs"
                    />
                </div>

                <div className="booking-body">

                    <div className="booking-catalog">
                        <div className="catalog-label">
                            Catalog · {visible.length} produse
                        </div>

                        {visible.length === 0 && (
                            <p className="lede">Niciun produs gasit. Incearca alt cuvant sau alta categorie.</p>
                        )}

                        <div className="product-grid">
                            {visible.map((p) => (
                                <article className="product" key={p.id}>
                                    <div className="product-img">
                                        <img src={p.src} alt={p.label} loading="lazy"/>
                                    </div>

                                    <div className="product-info">
                                        <h3>{p.label}</h3>

                                        {p.license && (
                                            <span className="product-note">Necesita permis de port-arma</span>
                                        )}

                                        <div className="product-row">
                                            <b className="price">{money(p.price)}</b>

                                            {p.sizes && (
                                                <select
                                                    className="size-select"
                                                    value={sizes[p.id] ?? ''}
                                                    onChange={(e) => setSizes((s) => ({ ...s, [p.id]: e.target.value }))}
                                                    aria-label={`Marime ${p.label}`}
                                                >
                                                    <option value="">Marime</option>
                                                    {p.sizes.map((s) => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>

                                        {errors[p.id] && (
                                            <span className="field-error">{errors[p.id]}</span>
                                        )}

                                        <button type="button" className="btn" onClick={() => addToCart(p)}>
                                            Adauga in cos
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>

                    <form className="booking-form" onSubmit={handleSubmit} noValidate>

                        <div className="catalog-label">Cos · {count} produse</div>

                        {lines.length === 0 ? (
                            <p className="cart-empty">Cosul este gol.</p>
                        ) : (
                            <ul className="cart-list">
                                {lines.map((l) => (
                                    <li className="cart-row" key={l.key}>
                                        <div className="cart-name">
                                            {l.product.label}
                                            {l.size && <small> · {l.size}</small>}
                                        </div>

                                        <div className="qty">
                                            <button type="button" onClick={() => changeQty(l.key, -1)} aria-label="Scade cantitatea">−</button>
                                            <span>{l.qty}</span>
                                            <button type="button" onClick={() => changeQty(l.key, 1)} aria-label="Creste cantitatea">+</button>
                                        </div>

                                        <b className="price">{money(l.product.price * l.qty)}</b>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {errors.cart && <span className="field-error">{errors.cart}</span>}

                        <div className="cart-total">
                            <span>Total</span>
                            <b className="price">{money(total)}</b>
                        </div>

                        {needsLicense && (
                            <p className="product-note">
                                Cosul contine arme de foc. Le poti ridica doar cu permis valabil.
                            </p>
                        )}

                        <label className="field">
                            <span>Nume</span>

                            <input
                                type="text"
                                value={nume}
                                onChange={(e) => setNume(e.target.value)}
                                placeholder="Numele tau"
                                autoComplete="name"
                            />

                            {errors.nume && <span className="field-error">{errors.nume}</span>}
                        </label>

                        <label className="field">
                            <span>Telefon</span>

                            <input
                                type="tel"
                                value={telefon}
                                onChange={(e) => setTelefon(e.target.value)}
                                placeholder="07x - xxxx"
                                autoComplete="tel"
                            />

                            {errors.telefon && <span className="field-error">{errors.telefon}</span>}
                        </label>

                        <label className="field">
                            <span>Iban</span>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={8}
                                value={iban}
                                onChange={(e) => setIban(e.target.value.replace(/\D/g, ''))}
                                placeholder="xxxx"
                                autoComplete="off"
                            />

                            {errors.iban && <span className="field-error">{errors.iban}</span>}
                        </label>

                        <label className="field">
                            <span>Mesaj (optional)</span>

                            <textarea
                                value={mesaj}
                                onChange={(e) => setMesaj(e.target.value)}
                                placeholder="Detalii despre comanda, ridicare, livrare..."
                                rows={3}
                            />
                        </label>

                        <button type="submit" className="btn">
                            Trimite comanda →
                        </button>

                    </form>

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

export default GunShop

