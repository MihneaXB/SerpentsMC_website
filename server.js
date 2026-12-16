import express from 'express'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const MC_ID = 'ntapnq6dqNc'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

app.set('trust proxy', 1)

app.use('/api/events', express.json({ limit: '200kb' }))
app.use(express.json({ limit: '10kb' }))
app.use('/api/comanda', rateLimit({ windowMs: 60 * 60 * 1000, max: 10 }))

const clip = (s, n) => String(s ?? '').slice(0, n)

app.post('/api/comanda', async (req, res) => {
    const { nume, telefon, iban, mesaj, total, produse } = req.body ?? {}

    if (!nume?.trim() || !telefon?.trim() || !Array.isArray(produse) || !produse.length) {
        return res.status(400).json({ error: 'Date lipsă' })
    }

    const comanda = {
        nume: clip(nume, 100),
        telefon: clip(telefon, 30),
        iban: clip(iban, 40),
        mesaj: clip(mesaj, 500),
        total: Number(total) || 0,
        produse: produse.slice(0, 30).map((p) => ({
            produs: clip(p.produs, 80),
            marime: clip(p.marime, 5),
            cantitate: Number(p.cantitate) || 1,
        })),
        timestamp: new Date().toISOString(),
    }

    try {
        const r = await fetch(process.env.BOT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.BOT_TOKEN}`,
            },
            body: JSON.stringify(comanda),
        })

        if (!r.ok) return res.status(502).json({ error: 'Botul a refuzat comanda' })
        res.json({ ok: true })
    } catch {
        res.status(502).json({ error: 'Nu m-am putut conecta la bot' })
    }
})

const ADMIN_KEY = process.env.ADMIN_KEY ?? ''
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data')
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads')
const DB_FILE = path.join(DATA_DIR, 'events.json')

const MAX_UPLOAD_MB = 20

fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const readEvents = () => {
    try {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
    } catch {
        return []
    }
}

const writeEvents = (list) => {
    const tmp = `${DB_FILE}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(list, null, 2))
    fs.renameSync(tmp, DB_FILE)
}

const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    skipSuccessfulRequests: true,
    message: { error: 'Prea multe încercări. Revino mai târziu.' },
})

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest()

function requireAdmin(req, res, next) {
    if (ADMIN_KEY.length < 16) {
        return res.status(503).json({ error: 'Administrarea nu este configurată.' })
    }

    const ok = crypto.timingSafeEqual(sha(req.get('x-admin-key') ?? ''), sha(ADMIN_KEY))

    if (!ok) return res.status(401).json({ error: 'Cheie invalidă.' })

    next()
}

const admin = [adminLimiter, requireAdmin]

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const strList = (v) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, 50) : [])

// Acceptă căi locale (ex. /uploads/x.jpg sau /events/blindbox/1.jpg), fără "..".
const localImage = (v) => {
    const s = str(v, 300)
    return /^\/[\w./-]+$/.test(s) && !s.includes('..') ? s : ''
}

const httpUrl = (v) => {
    const s = str(v, 500)
    try {
        return ['http:', 'https:'].includes(new URL(s).protocol) ? s : ''
    } catch {
        return ''
    }
}

const isoDate = (v) => {
    const d = new Date(v)
    return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

function cleanEvent(id, b = {}) {
    const title = str(b.title, 200)
    const startsAt = isoDate(b.startsAt)
    const poster = localImage(b.poster)

    if (!title || !startsAt || !poster) return null

    const endsAt = b.endsAt ? isoDate(b.endsAt) : null

    return {
        id,
        title,
        startsAt,
        ...(endsAt ? { endsAt } : {}),
        location: str(b.location, 300),
        description: str(b.description, 5000),
        poster,
        mapImage: localImage(b.mapImage),
        gallery: Array.isArray(b.gallery)
            ? b.gallery.map(localImage).filter(Boolean).slice(0, 30)
            : [],
        link: httpUrl(b.link),
        linkLabel: str(b.linkLabel, 80),
        program: Array.isArray(b.program)
            ? b.program
                .slice(0, 50)
                .map((s) => ({ time: str(s?.time, 20), text: str(s?.text, 300) }))
                .filter((s) => s.text)
            : [],
        rules: strList(b.rules),
        prizes: strList(b.prizes),
        bring: strList(b.bring),
    }
}

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }

const upload = multer({
    storage: multer.diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) =>
            cb(null, `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${EXT[file.mimetype]}`),
    }),
    limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => cb(null, Boolean(EXT[file.mimetype])),
})

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '365d', immutable: true }))

app.get('/api/events', (_req, res) => {
    res.set('Cache-Control', 'no-cache')
    res.json(readEvents().sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)))
})

app.get('/api/admin/check', ...admin, (_req, res) => res.json({ ok: true }))

app.put('/api/events/:id', ...admin, (req, res) => {
    const id = req.params.id

    if (!/^[a-z0-9-]{1,100}$/.test(id)) {
        return res.status(400).json({ error: 'Id invalid.' })
    }

    const event = cleanEvent(id, req.body)

    if (!event) {
        return res.status(400).json({ error: 'Lipsesc titlul, data de start sau afișul.' })
    }

    writeEvents([...readEvents().filter((e) => e.id !== id), event])
    res.json(event)
})

app.delete('/api/events/:id', ...admin, (req, res) => {
    writeEvents(readEvents().filter((e) => e.id !== req.params.id))
    res.json({ ok: true })
})

app.post('/api/upload', ...admin, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Alege o imagine JPG, PNG, WebP sau GIF.' })
    }

    res.json({ url: `/uploads/${req.file.filename}` })
})

app.use((err, _req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            error:
                err.code === 'LIMIT_FILE_SIZE'
                    ? `Imaginea are peste ${MAX_UPLOAD_MB} MB.`
                    : 'Încărcare eșuată.',
        })
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Cererea este prea mare.' })
    }

    next(err)
})

app.use(express.static(path.join(__dirname, 'dist')))
app.use((req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')))

app.listen(3001, '127.0.0.1', () => console.log('Server pe http://127.0.0.1:3001'))
 