import { useCallback, useEffect, useRef, useState } from 'react'
import './StreetGlide.css'

const MODEL_SRC = '/assets/harley-davidson_model.glb'
const STORAGE_KEY = 'serpents-streetglide-colors'

// Materialele modelului: nume afișat în listă (ordinea de aici e și ordinea din listă)
const LABELS = {
    body_color: 'Vopsea',
    chrome: 'Crom',
    black_chrome: 'Caroserie',
    black_mate: 'Motor',
    black_plastic: 'Suport motor',
    texture1gloss: 'Suport placuta',
    texture2mate: 'Manșoane și alte elemente',
    texture3aluminium: 'Furnca',
    seat: 'Șa',
    tire: 'Anvelope',
    brakedisc: 'Disc de frână',
    headlight: 'Far',
    brakelight: 'Stop',
    reflectors: 'Reflectoare',
    Mirror: 'Oglinzi',
}

const HIDDEN = new Set(['spdglass', 'wingblackmate'])

const labelFor = (name) => LABELS[name] ?? name

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)

const isHex = (v) => /^#[0-9a-fA-F]{6}$/.test(v)

const hexToFactor = (hex) => {
    const n = parseInt(hex.slice(1), 16)

    return [
        toLinear(((n >> 16) & 255) / 255),
        toLinear(((n >> 8) & 255) / 255),
        toLinear((n & 255) / 255),
        1,
    ]
}

const factorToHex = (factor) =>
    '#' + factor
        .slice(0, 3)
        .map((c) => Math.round(Math.min(1, Math.max(0, toSrgb(c))) * 255).toString(16).padStart(2, '0'))
        .join('')

const loadSaved = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
    } catch {
        return {}
    }
}

function StreetGlide() {
    const sectionRef = useRef(null)
    const viewerRef = useRef(null)
    const groupsRef = useRef(new Map())     // nume material -> [materiale]
    const originalsRef = useRef(new Map())  // nume material -> { factor, texture }
    const downRef = useRef(null)
    const indexToNameRef = useRef(new Map())  // index material -> nume
    const listRef = useRef(null)
    const itemRefs = useRef(new Map())

    const [visible, setVisible] = useState(false)
    const [status, setStatus] = useState('Pregătesc modelul…')
    const [ready, setReady] = useState(false)
    const [names, setNames] = useState([])
    const [selected, setSelected] = useState(null)
    const [colors, setColors] = useState({})      // { nume: { hex, flat } }
    const [hexDraft, setHexDraft] = useState('')

    // ---------- încarcă biblioteca și modelul doar când secțiunea ajunge aproape pe ecran ----------

    useEffect(() => {
        const node = sectionRef.current

        if (!node) {
            return
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true)
                    observer.disconnect()
                }
            },
            { rootMargin: '400px' }
        )

        observer.observe(node)

        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (!visible) {
            return
        }

        setStatus('Se încarcă modelul 3D (15 MB)…')

        import('@google/model-viewer').catch(() => {
            setStatus('Vizualizatorul 3D nu a putut fi încărcat.')
        })
    }, [visible])

    // ---------- aplicare / resetare culori ----------

    const applyColor = useCallback((name, hex, flat) => {
        const group = groupsRef.current.get(name)
        const original = originalsRef.current.get(name)

        if (!group || !original) {
            return
        }

        group.forEach((material) => {
            const pbr = material.pbrMetallicRoughness

            const [r, g, b] = hexToFactor(hex)

            // păstrăm transparența originală (sticla, straturile transparente)
            pbr.setBaseColorFactor([r, g, b, original.factor[3] ?? 1])
            pbr.baseColorTexture.setTexture(flat ? null : original.texture)
        })
    }, [])

    const restoreMaterial = useCallback((name) => {
        const group = groupsRef.current.get(name)
        const original = originalsRef.current.get(name)

        if (!group || !original) {
            return
        }

        group.forEach((material) => {
            const pbr = material.pbrMetallicRoughness

            pbr.setBaseColorFactor(original.factor)
            pbr.baseColorTexture.setTexture(original.texture)
        })
    }, [])

    const saveColors = (next) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
            // spațiul de stocare poate fi blocat; ignorăm
        }
    }

    // ---------- evenimentele viewer-ului ----------

    useEffect(() => {
        const viewer = viewerRef.current

        if (!visible || !viewer) {
            return
        }

        const onLoad = () => {
            const groups = new Map()
            const originals = new Map()
            const indexToName = new Map()

            viewer.model.materials.forEach((material, index) => {
                const name = material.name || `Material ${index + 1}`

                indexToName.set(material.index ?? index, name)

                if (!groups.has(name)) {
                    groups.set(name, [])

                    const pbr = material.pbrMetallicRoughness

                    originals.set(name, {
                        factor: [...pbr.baseColorFactor],
                        texture: pbr.baseColorTexture?.texture ?? null,
                    })
                }

                groups.get(name).push(material)
            })

            groupsRef.current = groups
            indexToNameRef.current = indexToName
            originalsRef.current = originals

            // reaplică culorile salvate local
            const saved = loadSaved()
            const restored = {}

            Object.entries(saved).forEach(([name, value]) => {
                if (groups.has(name) && isHex(value?.hex)) {
                    restored[name] = { hex: value.hex, flat: Boolean(value.flat) }
                    applyColor(name, value.hex, Boolean(value.flat))
                }
            })

            setColors(restored)
            const order = Object.keys(LABELS)

            setNames(
                [...groups.keys()]
                    .filter((name) => !HIDDEN.has(name))
                    .sort((a, b) => {
                        const ia = order.indexOf(a) === -1 ? 999 : order.indexOf(a)
                        const ib = order.indexOf(b) === -1 ? 999 : order.indexOf(b)

                        return ia - ib
                    })
            )
            setStatus('Model încărcat. Click pe o piesă ca să o recolorezi.')
            setReady(true)
        }

        const onError = () => {
            setStatus('Modelul nu a putut fi încărcat. Verifică fișierul din /assets.')
        }

        const onPointerDown = (e) => {
            downRef.current = { x: e.clientX, y: e.clientY }
        }

        // click scurt (nu tragere pentru rotire) = selectează materialul de sub cursor
        const onPointerUp = (e) => {
            const down = downRef.current

            if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
                return
            }

            const rect = viewer.getBoundingClientRect()
            const material = viewer.materialFromPoint(e.clientX - rect.left, e.clientY - rect.top)

            if (!material) {
                return
            }

            // găsește numele materialului: întâi după index, apoi după identitate, apoi după nume
            let found = indexToNameRef.current.get(material.index)

            if (!found) {
                for (const [name, group] of groupsRef.current) {
                    if (group.includes(material)) {
                        found = name
                        break
                    }
                }
            }

            if (!found && material.name && groupsRef.current.has(material.name)) {
                found = material.name
            }

            if (found && HIDDEN.has(found)) {
                return
            }

            if (found) {
                setSelected(found)
            } else {
                console.log('Material negăsit în listă:', material)
            }
        }

        viewer.addEventListener('load', onLoad)
        viewer.addEventListener('error', onError)
        viewer.addEventListener('pointerdown', onPointerDown)
        viewer.addEventListener('pointerup', onPointerUp)

        return () => {
            viewer.removeEventListener('load', onLoad)
            viewer.removeEventListener('error', onError)
            viewer.removeEventListener('pointerdown', onPointerDown)
            viewer.removeEventListener('pointerup', onPointerUp)
        }
    }, [visible, applyColor])

    // ---------- culoarea afișată în panou pentru materialul selectat ----------

    const currentHex = selected
        ? colors[selected]?.hex ?? factorToHex(originalsRef.current.get(selected)?.factor ?? [1, 1, 1, 1])
        : '#ffffff'

    const currentFlat = selected ? Boolean(colors[selected]?.flat) : false

    useEffect(() => {
        setHexDraft(currentHex.toUpperCase())
    }, [currentHex, selected])

    // derulează lista până la materialul selectat, ca să se vadă evidențierea
    useEffect(() => {
        const list = listRef.current
        const item = itemRefs.current.get(selected)

        if (!list || !item) {
            return
        }

        if (item.offsetTop < list.scrollTop) {
            list.scrollTop = item.offsetTop
        } else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
            list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight
        }
    }, [selected])

    const updateSelected = (patch) => {
        if (!selected) {
            return
        }

        const base = colors[selected] ?? { hex: currentHex, flat: false }
        const next = { ...base, ...patch }
        const all = { ...colors, [selected]: next }

        applyColor(selected, next.hex, next.flat)
        setColors(all)
        saveColors(all)
    }

    const resetSelected = () => {
        if (!selected) {
            return
        }

        restoreMaterial(selected)

        const all = { ...colors }
        delete all[selected]

        setColors(all)
        saveColors(all)
    }

    const resetAll = () => {
        names.forEach((name) => restoreMaterial(name))
        setColors({})
        saveColors({})
    }

    const exportColors = () => {
        const blob = new Blob([JSON.stringify(colors, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = url
        link.download = 'serpents-street-glide-culori.json'
        link.click()

        URL.revokeObjectURL(url)
    }

    const handleHexChange = (value) => {
        const next = value.startsWith('#') ? value : `#${value}`

        setHexDraft(next.toUpperCase())

        if (isHex(next)) {
            updateSelected({ hex: next.toLowerCase() })
        }
    }

    const paintedCount = Object.keys(colors).length

    return (
        <section id="workshop" className="info-section sg" ref={sectionRef}>
            <div className="info-content">
                <span className="eyebrow">Serpents Motor Works · Custom Lab</span>

                <h2>
                    Your bike. <span className="accent">Your rules.</span>
                </h2>

                <p>
                    Intră în atelierul nostru digital. Rotește motocicleta, apropie
                    cu scroll și recolorează fiecare material. Culorile tale se
                    păstrează pe acest dispozitiv.
                </p>

                <div className="sg-workspace">
                    <div className="sg-view">
                        <div className="sg-view-title">
                            <span>HARLEY-DAVIDSON · SEVENTY-TWO 2015</span>
                            <span>MODEL 3D</span>
                        </div>

                        {visible && (
                            <model-viewer
                                ref={viewerRef}
                                src={MODEL_SRC}
                                alt="Harley-Davidson Seventy-Two 2015, vizualizator 3D interactiv"
                                camera-controls
                                auto-rotate
                                interaction-prompt="none"
                                shadow-intensity="1"
                                exposure="1"
                                environment-image="neutral"
                                tone-mapping="neutral"
                                touch-action="pan-y"
                            ></model-viewer>
                        )}

                        <div className="sg-status" role="status">{status}</div>
                    </div>

                    <aside className="sg-controls">
                        <div className="sg-controls-head">
                            <span className="eyebrow">Paint lab</span>
                            <p>
                                {ready
                                    ? `${names.length} materiale · ${paintedCount} recolorate`
                                    : 'Materialele apar după încărcarea modelului.'}
                            </p>
                        </div>

                        <div className="sg-materials" aria-label="Materialele modelului" ref={listRef}>
                            {names.map((name) => (
                                <button
                                    type="button"
                                    key={name}
                                    ref={(el) => {
                                        if (el) {
                                            itemRefs.current.set(name, el)
                                        } else {
                                            itemRefs.current.delete(name)
                                        }
                                    }}
                                    className={`sg-material ${selected === name ? 'active' : ''}`}
                                    onClick={() => setSelected(name)}
                                >
                                    <i
                                        className="sg-swatch"
                                        style={colors[name] ? { background: colors[name].hex } : undefined}
                                    />
                                    <span>{labelFor(name)}</span>
                                </button>
                            ))}
                        </div>

                        {selected && (
                            <div className="sg-paint">
                                <span className="sg-label">Material selectat</span>
                                <strong>{labelFor(selected)}</strong>

                                <div className="sg-paint-row">
                                    <input
                                        type="color"
                                        value={currentHex}
                                        onChange={(e) => updateSelected({ hex: e.target.value })}
                                        aria-label="Alege culoarea"
                                    />

                                    <input
                                        type="text"
                                        value={hexDraft}
                                        maxLength={7}
                                        onChange={(e) => handleHexChange(e.target.value)}
                                        aria-label="Culoare în format hexazecimal"
                                    />
                                </div>

                                <label className="sg-flat">
                                    <input
                                        type="checkbox"
                                        checked={currentFlat}
                                        onChange={(e) => updateSelected({ flat: e.target.checked })}
                                    />
                                    Culoare solidă (fără textura originală)
                                </label>

                                <button type="button" className="sg-btn" onClick={resetSelected}>
                                    ↺ Resetează materialul
                                </button>
                            </div>
                        )}

                        <div className="sg-actions">
                            <button type="button" className="sg-btn" onClick={resetAll} disabled={!ready}>
                                ↺ Resetează toate culorile
                            </button>

                            <button type="button" className="sg-btn" onClick={exportColors} disabled={!paintedCount}>
                                ↓ Descarcă o copie JSON
                            </button>
                        </div>
                    </aside>
                </div>

                <p className="sg-help">
                    Ține apăsat și trage pentru rotire, folosește scroll pentru zoom
                    și dă click pe o piesă sau alege din listă. Se salvează doar
                    culorile și opțiunea de culoare solidă. Piesele care împart același
                    material se colorează împreună.
                </p>
            </div>
        </section>
    )
}

export default StreetGlide
