import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './angajareTattoo.css'

function Angajare() {
    const navigate = useNavigate()

    const [form, setForm] = useState({
        nume: '',
        prenume: '',
        luni: '',
        telefon: '',
        ibanCnp: '',
    })

    const [message, setMessage] = useState('')

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const response = await fetch(
                'http://localhost:8080/api/applications',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(form)
                }
            )

            if (!response.ok) {
                throw new Error('Eroare la trimiterea cererii')
            }

            setMessage('Cererea a fost trimisă cu succes.')

            setForm({
                nume: '',
                prenume: '',
                luni: '',
                telefon: '',
                ibanCnp: '',
            })

        } catch (error) {
            console.error(error)
            setMessage('A apărut o eroare. Încearcă din nou.')
        }
    }

    return (
        <main className="application-page">
            <div className="application-main">
                <button className="back-link" onClick={() => navigate('/')}>
                    ← Inapoi
                </button>

                <div className="application-container">

                    <div className="eyebrow">
                        SERPENTS MC
                    </div>

                    <h1>
                        ANGAJEAZĂ-TE
                    </h1>

                    <p>
                        Completează formularul de mai jos pentru a aplica
                        pentru un loc de muncă în cadrul afacerilor clubului.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <div className="form-row">

                            <div className="form-group">
                                <label>Nume</label>
                                <input
                                    type="text"
                                    name="nume"
                                    value={form.nume}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Prenume</label>
                                <input
                                    type="text"
                                    name="prenume"
                                    value={form.prenume}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>

                        <div className="form-group">
                            <label>Număr luni</label>
                            <input
                                type="number"
                                name="luni"
                                value={form.luni}
                                onChange={handleChange}
                                min="0"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Număr telefon</label>
                            <input
                                type="text"
                                name="telefon"
                                value={form.telefon}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>IBAN / CNP</label>
                            <input
                                type="text"
                                name="ibanCnp"
                                value={form.ibanCnp}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn">
                            TRIMITE CEREREA
                        </button>

                    </form>

                    {message && (
                        <div className="form-message">
                            {message}
                        </div>
                    )}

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

        </main>
    )
}

export default Angajare