import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { HashRouter, Routes, Route, NavLink, Navigate, useParams, Link } from 'react-router-dom'
import { LayoutDashboard, Package, QrCode, Radar, Map as MapIcon, ShieldAlert, Database, Menu, Plus, Pencil, Trash2, X, Eye, Camera, Bell, Sparkles } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import { QRCodeSVG } from 'qrcode.react'
import { KEY, U, genKode, seed } from './data.js'

const Ctx = createContext(), useDB = () => useContext(Ctx)
const dt = t => new Date(t).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })
const BC = { Active: 'bg-blue-100 text-blue-700', Verified: 'bg-green-100 text-green-700', Flagged: 'bg-amber-100 text-amber-700', Revoked: 'bg-red-100 text-red-700', Terverifikasi: 'bg-green-100 text-green-700', 'Tidak Dikenal': 'bg-red-100 text-red-700', 'Tidak Wajar': 'bg-amber-100 text-amber-700', New: 'bg-red-100 text-red-700', Investigating: 'bg-amber-100 text-amber-700', Resolved: 'bg-green-100 text-green-700' }
const Badge = ({ s }) => <span className={'whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ' + (BC[s] || 'bg-slate-100')}>{s}</span>
const Title = ({ children, right }) => <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h1 className="text-xl font-bold text-navy">{children}</h1>{right}</div>
const Stat = ({ l, v, c = 'text-navy' }) => <div className="card"><div className="text-xs text-slate-500">{l}</div><div className={'text-2xl font-bold ' + c}>{v}</div></div>
const Disc = () => <p className="text-xs text-slate-500">Simulasi autentikasi berbasis data lokal, bukan sistem keamanan kriptografis atau verifikasi server yang sebenarnya. Status dan riwayat hanya berlaku pada browser ini.</p>
function Modal({ title, onClose, children }) { return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"><div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-xl bg-white p-5"><div className="mb-3 flex justify-between"><b className="text-navy">{title}</b><button onClick={onClose}><X size={18} /></button></div>{children}</div></div> }

function Crud({ title, rows, fields, onSave, onDel, act, init = {}, extra, noAdd }) {
  const [f, setF] = useState(null), [q, setQ] = useState('')
  const lab = (r, x) => x.dt ? dt(r[x.k]) : x.t === 'select' ? (x.o.find(o => o[0] === r[x.k]) || [])[1] ?? r[x.k] : r[x.k]
  const list = rows.filter(r => JSON.stringify(Object.values(r)).toLowerCase().includes(q.toLowerCase()))
  const cols = fields.filter(x => !x.h)
  const submit = e => { e.preventDefault(); const o = { ...f }; fields.forEach(x => { if (x.t === 'number') o[x.k] = +o[x.k] }); onSave(o); setF(null) }
  return <div className="card">
    <div className="mb-3 flex flex-wrap gap-2"><b className="mr-auto text-navy">{title}</b><input className="inp !w-40" placeholder="Cari..." value={q} onChange={e => setQ(e.target.value)} />{extra}{!noAdd && <button className="btn" onClick={() => setF({ ...init })}><Plus size={14} />Tambah</button>}</div>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-xs text-slate-500">{cols.map(x => <th key={x.k} className="p-2">{x.l}</th>)}<th /></tr></thead>
      <tbody>{list.map(r => <tr key={r.id} className="border-b hover:bg-slate-50">{cols.map(x => <td key={x.k} className="p-2">{x.badge ? <Badge s={r[x.k]} /> : lab(r, x)}</td>)}
        <td className="whitespace-nowrap p-2 text-right">{act?.(r)}<button className="p-1" onClick={() => setF({ ...r })}><Pencil size={15} /></button><button className="p-1 text-red-600" onClick={() => confirm('Hapus data ini?') && onDel(r.id)}><Trash2 size={15} /></button></td></tr>)}
        {!list.length && <tr><td className="p-4 text-center text-slate-400" colSpan={9}>Tidak ada data</td></tr>}</tbody></table></div>
    {f && <Modal title={f.id ? 'Ubah data' : 'Tambah data'} onClose={() => setF(null)}><form onSubmit={submit} className="space-y-3">
      {fields.filter(x => !x.ro).map(x => <label key={x.k} className="block text-sm"><span className="text-slate-600">{x.l}</span>
        {x.t === 'select' ? <select required className="inp" value={f[x.k] ?? ''} onChange={e => setF({ ...f, [x.k]: e.target.value })}><option value="">Pilih...</option>{x.o.map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
          : <input required className="inp" type={x.t || 'text'} step="any" value={f[x.k] ?? ''} onChange={e => setF({ ...f, [x.k]: e.target.value })} />}</label>)}
      <div className="flex justify-end gap-2"><button type="button" className="btn2" onClick={() => setF(null)}>Batal</button><button className="btn">Simpan</button></div></form></Modal>}
  </div>
}

const verifUrl = k => `${location.origin}${location.pathname}#/v/${k}`
const rn = (db, id) => db.regions.find(r => r.id === id)?.nama || '-'
const PM = ['Tidak Wajar', 'Tidak Dikenal']

function Dashboard() {
  const { db } = useDB(), sus = db.scans.filter(s => PM.includes(s.hasil)).length
  const days = Array.from({ length: 14 }, (_, i) => { const t = new Date(Date.now() - (13 - i) * 864e5), k = t.toISOString().slice(0, 10), s = db.scans.filter(x => x.waktu.slice(0, 10) === k); return { tgl: k.slice(5), Pemindaian: s.length, Mencurigakan: s.filter(x => PM.includes(x.hasil)).length } })
  const bad = db.products.map(p => ({ p, n: db.codes.filter(c => c.productId === p.id && ['Flagged', 'Revoked'].includes(c.status)).length })).filter(x => x.n)
  return <div><Title>Brand Protection Dashboard</Title>
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat l="Produk terdaftar" v={db.products.length} /><Stat l="Kode autentikasi" v={db.codes.length} /><Stat l="Total pemindaian" v={db.scans.length} /><Stat l="Pemindaian mencurigakan" v={sus} c="text-red-600" /></div>
    <div className="grid gap-4 lg:grid-cols-3"><div className="card lg:col-span-2"><b className="text-sm text-navy">Aktivitas verifikasi 14 hari terakhir</b><div className="h-64"><ResponsiveContainer><LineChart data={days}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="tgl" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Legend /><Line dataKey="Pemindaian" stroke="#06b6d4" strokeWidth={2} /><Line dataKey="Mencurigakan" stroke="#dc2626" strokeWidth={2} /></LineChart></ResponsiveContainer></div></div>
      <div className="card"><b className="text-sm text-navy">Produk dengan indikasi pemalsuan</b><ul className="mt-2 divide-y text-sm">{bad.map(x => <li key={x.p.id} className="flex justify-between py-2"><span>{x.p.nama}<br /><span className="text-xs text-slate-500">{x.p.merek} · {x.p.batch}</span></span><Badge s={x.n + ' kode'} /></li>)}{!bad.length && <li className="py-2 text-slate-400">Tidak ada</li>}</ul></div></div></div>
}

function Products() {
  const { db, set, upsert, remove } = useDB(), [g, setG] = useState(null)
  const rows = db.products.map(p => ({ ...p, jml: db.codes.filter(c => c.productId === p.id).length }))
  const gen = e => { e.preventDefault(); const n = Math.min(100, Math.max(1, +g.n)); set(x => { const ex = new Set(x.codes.map(c => c.kode)), nc = []; while (nc.length < n) { const k = genKode(); if (!ex.has(k)) { ex.add(k); nc.push({ id: U(), kode: k, productId: g.p.id, status: 'Active', history: [{ tgl: new Date().toISOString().slice(0, 10), ket: 'Kode dibuat (Active)' }] }) } } return { ...x, codes: [...x.codes, ...nc] } }); setG(null) }
  return <div><Title>Registrasi Produk</Title>
    <Crud title="Data produk" rows={rows} onSave={({ jml, ...f }) => upsert('products', f)} onDel={id => confirm('Kode terkait ikut terhapus. Lanjut?') && set(x => ({ ...x, products: x.products.filter(p => p.id !== id), codes: x.codes.filter(c => c.productId !== id) }))} act={r => <button className="btn2 !px-2 !py-1 mr-1" onClick={() => setG({ p: r, n: 5 })}><Sparkles size={13} />Generate kode</button>}
      fields={[{ k: 'merek', l: 'Merek' }, { k: 'nama', l: 'Nama produk' }, { k: 'kategori', l: 'Kategori' }, { k: 'batch', l: 'Nomor batch' }, { k: 'tglProduksi', l: 'Tgl produksi', t: 'date' }, { k: 'produsen', l: 'Produsen' }, { k: 'jml', l: 'Jumlah kode', ro: 1 }]} />
    {g && <Modal title={'Generate kode: ' + g.p.nama} onClose={() => setG(null)}><form onSubmit={gen} className="space-y-3"><label className="block text-sm">Jumlah unit (maks 100)<input type="number" min="1" max="100" className="inp" value={g.n} onChange={e => setG({ ...g, n: e.target.value })} /></label><button className="btn">Buat kode unik</button></form></Modal>}</div>
}

function Codes() {
  const { db, set, remove } = useDB(), [fs, setFs] = useState(''), [det, setDet] = useState(null)
  const pr = id => db.products.find(p => p.id === id)
  const rows = db.codes.filter(c => !fs || c.status === fs).map(c => ({ ...c, produk: pr(c.productId)?.nama, batch: pr(c.productId)?.batch, jml: db.scans.filter(s => s.kodeId === c.id).length }))
  const save = ({ produk, batch, jml, ...f }) => set(x => ({ ...x, codes: x.codes.map(c => c.id !== f.id ? c : { ...f, history: f.status !== c.status ? [...c.history, { tgl: new Date().toISOString().slice(0, 10), ket: `Status ${c.status} → ${f.status} (manual)` }] : c.history }) }))
  const c = det && rows.find(x => x.id === det)
  return <div><Title>Kode Autentikasi Unik</Title>
    <Crud title="Daftar kode" rows={rows} noAdd onSave={save} onDel={id => remove('codes', id)} extra={<select className="inp !w-36" value={fs} onChange={e => setFs(e.target.value)}><option value="">Semua status</option>{['Active', 'Verified', 'Flagged', 'Revoked'].map(s => <option key={s}>{s}</option>)}</select>}
      act={r => <button className="p-1 text-accent" onClick={() => setDet(r.id)}><QrCode size={15} /></button>}
      fields={[{ k: 'kode', l: 'Kode', ro: 1 }, { k: 'produk', l: 'Produk', ro: 1 }, { k: 'batch', l: 'Batch', ro: 1 }, { k: 'status', l: 'Status', t: 'select', o: ['Active', 'Verified', 'Flagged', 'Revoked'].map(s => [s, s]), badge: 1 }, { k: 'jml', l: 'Dipindai', ro: 1 }]} />
    {c && <Modal title={'Kode ' + c.kode} onClose={() => setDet(null)}><div className="space-y-2 text-sm"><div className="flex gap-4"><QRCodeSVG value={verifUrl(c.kode)} size={120} /><div><b>{c.produk}</b><div>{pr(c.productId)?.merek} · {c.batch}</div><Badge s={c.status} /><div className="mt-1 text-xs text-slate-500">QR berisi tautan dengan kode unik; identitas dicari di data lokal saat verifikasi.</div></div></div>
      <b className="block pt-2">Riwayat status</b><ul className="divide-y">{c.history.map((h, i) => <li key={i} className="py-1">{h.tgl} — {h.ket}</li>)}</ul>
      <b className="block pt-2">Riwayat pemindaian</b><ul className="divide-y">{db.scans.filter(s => s.kodeId === c.id).map(s => <li key={s.id} className="flex justify-between py-1"><span>{dt(s.waktu)} · {rn(db, s.regionId)}</span><Badge s={s.hasil} /></li>)}</ul></div></Modal>}</div>
}

function Verify({ pub }) {
  const { kode } = useParams(), { db, setDb } = useDB(), [inp, setInp] = useState(kode || ''), [reg, setReg] = useState(db.regions[0]?.id), [res, setRes] = useState(null), [cam, setCam] = useState(false), vid = useRef()
  const cek = raw => {
    const k = (raw || '').trim().toUpperCase(); if (!k) return
    const now = new Date().toISOString(), c = db.codes.find(x => x.kode === k); let hasil = 'Tidak Dikenal', why = [], up = {}
    const prev = c ? db.scans.filter(s => s.kodeId === c.id) : []
    if (c) {
      const all = [...prev, { waktu: now, regionId: reg }], rec = all.filter(s => Date.now() - new Date(s.waktu) < 864e5)
      if (c.status === 'Flagged') why.push('Kode sudah ditandai mencurigakan.')
      if (c.status === 'Revoked') why.push('Kode sudah dicabut oleh pemilik merek.')
      if (new Set(rec.map(s => s.regionId)).size >= 2) why.push('Dipindai dari wilayah berbeda dalam 24 jam.')
      if (all.length >= 5) why.push('Dipindai berulang kali (≥5).')
      hasil = why.length ? 'Tidak Wajar' : 'Terverifikasi'
      const day = now.slice(0, 10), h = [...c.history]; let status = c.status
      if (hasil === 'Terverifikasi' && c.status === 'Active') { status = 'Verified'; h.push({ tgl: day, ket: 'Pemindaian pertama: Terverifikasi' }) }
      if (hasil === 'Tidak Wajar' && !['Flagged', 'Revoked'].includes(c.status)) { status = 'Flagged'; h.push({ tgl: day, ket: 'Ditandai otomatis: ' + why.join(' ') }) }
      up = { status, history: h }
    }
    setDb(x => ({ ...x, scans: [...x.scans, { id: U(), kodeId: c?.id || null, kode: k, waktu: now, regionId: reg, hasil }], codes: c ? x.codes.map(z => z.id === c.id ? { ...z, ...up } : z) : x.codes,
      cases: c && up.status === 'Flagged' && c.status !== 'Flagged' && !x.cases.some(z => z.kodeId === c.id && z.status !== 'Resolved') ? [...x.cases, { id: U(), kodeId: c.id, status: 'New', catatan: 'Dibuat otomatis: ' + why.join(' '), tgl: now.slice(0, 10) }] : x.cases }))
    setRes({ hasil, c, why, n: prev.length + 1, k })
  }
  useEffect(() => { if (kode) cek(kode) }, [kode])
  const scan = async () => {
    if (!('BarcodeDetector' in window)) return alert('Browser tidak mendukung pemindaian kamera. Gunakan input manual.')
    try {
      setCam(true); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); await new Promise(r => setTimeout(r, 100)); vid.current.srcObject = s; await vid.current.play()
      const det = new window.BarcodeDetector({ formats: ['qr_code'] })
      const t = setInterval(async () => { const r = await det.detect(vid.current); if (r[0]) { clearInterval(t); s.getTracks().forEach(x => x.stop()); const v = r[0].rawValue.split('/').pop(); setInp(v); cek(v); setCam(false) } }, 500)
    } catch { setCam(false); alert('Kamera tidak dapat diakses. Gunakan input manual.') }
  }
  const p = res?.c && db.products.find(x => x.id === res.c.productId), ok = res?.hasil === 'Terverifikasi'
  const body = <div className="mx-auto max-w-md">
    <Title>Cek Keaslian Produk</Title>
    <div className="card"><p className="mb-2 text-sm text-slate-600">Masukkan kode pada kemasan atau pindai QR.</p>
      <form className="space-y-2" onSubmit={e => { e.preventDefault(); cek(inp) }}><div className="flex gap-2"><input className="inp font-mono" value={inp} onChange={e => setInp(e.target.value)} placeholder="AC-XXXX-XXXX" /><button type="button" className="btn2" onClick={scan}><Camera size={14} /></button></div>
        <select className="inp" value={reg} onChange={e => setReg(e.target.value)}>{db.regions.map(r => <option key={r.id} value={r.id}>Lokasi simulasi: {r.nama}</option>)}</select><button className="btn w-full justify-center">Verifikasi</button></form>
      {cam && <video ref={vid} className="mt-3 w-full rounded-lg" muted playsInline />}</div>
    {res && <div className={'card mt-4 border-2 ' + (ok ? 'border-green-500' : res.hasil === 'Tidak Dikenal' ? 'border-red-500' : 'border-amber-500')}>
      <div className="text-lg font-bold">{ok ? 'Produk Terverifikasi' : res.hasil === 'Tidak Dikenal' ? 'Kode Tidak Dikenal' : 'Indikasi Pemindaian Tidak Wajar'}</div>
      {res.c ? <div className="mt-2 space-y-1 text-sm"><div><b>{p?.nama}</b></div><div>Merek: {p?.merek} · Batch: {p?.batch}</div><div>Produsen: {p?.produsen}</div><div>Status kode: <Badge s={res.c.status} /> · pemindaian ke-{res.n}</div>{res.why.map(w => <div key={w} className="text-amber-700">⚠ {w}</div>)}{!ok && <p className="text-xs">Harap berhati-hati dan hubungi pemilik merek.</p>}</div>
        : <p className="mt-2 text-sm">Kode <b className="font-mono">{res.k}</b> tidak terdaftar. Produk berpotensi palsu.</p>}</div>}
    {res?.c && <div className="card mt-4"><b className="text-sm text-navy">Riwayat pemindaian kode ini</b><ul className="mt-2 max-h-44 divide-y overflow-auto text-sm">{[...db.scans.filter(s => s.kodeId === res.c.id)].reverse().map(s => <li key={s.id} className="flex justify-between py-1"><span>{dt(s.waktu)} · {rn(db, s.regionId)}</span><Badge s={s.hasil} /></li>)}</ul></div>}
    <div className="mt-4"><Disc /></div></div>
  return pub ? <div className="min-h-screen p-4"><div className="mb-4 flex justify-between"><b className="text-navy">AuthentiCode</b><Link className="text-sm text-blue-700 underline" to="/">Panel brand owner</Link></div>{body}</div> : body
}

function Monitoring() {
  const { db, upsert, remove } = useDB(), cnt = {}
  db.scans.forEach(s => { cnt[s.kode] = (cnt[s.kode] || 0) + 1 })
  const rows = [...db.scans].sort((a, b) => b.waktu.localeCompare(a.waktu)).map(s => ({ ...s, ulang: cnt[s.kode] >= 3 ? `Berulang (${cnt[s.kode]}x)` : cnt[s.kode] + 'x' }))
  const notif = rows.filter(s => PM.includes(s.hasil)).slice(0, 6)
  return <div><Title>Scan Monitoring</Title>
    <div className="card mb-4"><b className="flex items-center gap-1 text-sm text-navy"><Bell size={15} />Notifikasi untuk pemilik merek</b><ul className="mt-2 divide-y text-sm">{notif.map(s => <li key={s.id} className="flex flex-wrap justify-between gap-1 py-1.5"><span>{s.hasil === 'Tidak Dikenal' ? 'Kode tidak dikenal' : 'Pola tidak wajar'} <b className="font-mono">{s.kode}</b> di {rn(db, s.regionId)}</span><span className="text-xs text-slate-500">{dt(s.waktu)}</span></li>)}</ul></div>
    <Crud title="Riwayat pemindaian" rows={rows} noAdd onSave={({ ulang, ...f }) => upsert('scans', f)} onDel={id => remove('scans', id)}
      fields={[{ k: 'waktu', l: 'Waktu', dt: 1, ro: 1 }, { k: 'kode', l: 'Kode', ro: 1 }, { k: 'regionId', l: 'Lokasi (simulasi)', t: 'select', o: db.regions.map(r => [r.id, r.nama]) }, { k: 'hasil', l: 'Hasil', t: 'select', o: ['Terverifikasi', 'Tidak Dikenal', 'Tidak Wajar'].map(s => [s, s]), badge: 1 }, { k: 'ulang', l: 'Frekuensi', ro: 1 }]} /></div>
}

const PL = { Sumatra: [[95.3, 5.6], [98, 4], [103.5, -0.5], [106, -3.5], [105.8, -5.8], [102, -4], [98.5, 0.5]], Jawa: [[105.2, -6.8], [108, -6.3], [111, -6.5], [114.5, -7.6], [114.3, -8.7], [110, -8.2], [106, -7.5]], Kalimantan: [[109, 1.5], [111, 2.5], [114, 4.2], [117.5, 6.7], [118.5, 1], [116.5, -3.8], [111, -3.2], [109, -1.8]], Sulawesi: [[119.3, -5.5], [120.5, -5.5], [121.5, -3], [123, -4.8], [122.5, -1], [125, 1.5], [120.5, 1], [119, 0], [119.4, -3.5]], Bali: [[114.5, -8.1], [115.7, -8.2], [115.5, -8.8], [114.7, -8.7]], Papua: [[131, -0.8], [134, -0.8], [138, -1.8], [141, -2.6], [141, -9], [138, -8.3], [135, -4], [132, -3]] }
const px = (lng, lat) => [(lng - 94) / 48 * 640, (8 - lat) / 19 * 300]
function Geo() {
  const { db, upsert, remove } = useDB(), [f, setF] = useState({ a: '', b: '', p: '', batch: '' })
  const pc = id => db.codes.find(c => c.id === id)?.productId
  const sc = db.scans.filter(s => { const p = db.products.find(x => x.id === pc(s.kodeId)); return (!f.a || s.waktu.slice(0, 10) >= f.a) && (!f.b || s.waktu.slice(0, 10) <= f.b) && (!f.p || p?.id === f.p) && (!f.batch || p?.batch === f.batch) })
  const st = db.regions.map(r => { const x = sc.filter(s => s.regionId === r.id); return { ...r, Terverifikasi: x.filter(s => s.hasil === 'Terverifikasi').length, Mencurigakan: x.filter(s => PM.includes(s.hasil)).length } })
  return <div><Title>Geographic Analytics</Title>
    <div className="card mb-4 flex flex-wrap gap-2"><input type="date" className="inp !w-40" value={f.a} onChange={e => setF({ ...f, a: e.target.value })} /><input type="date" className="inp !w-40" value={f.b} onChange={e => setF({ ...f, b: e.target.value })} /><select className="inp !w-44" value={f.p} onChange={e => setF({ ...f, p: e.target.value })}><option value="">Semua produk</option>{db.products.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}</select><select className="inp !w-36" value={f.batch} onChange={e => setF({ ...f, batch: e.target.value })}><option value="">Semua batch</option>{[...new Set(db.products.map(p => p.batch))].map(b => <option key={b}>{b}</option>)}</select><button className="btn2" onClick={() => setF({ a: '', b: '', p: '', batch: '' })}>Reset filter</button></div>
    <div className="grid gap-4 lg:grid-cols-2"><div className="card"><b className="text-sm text-navy">Peta persebaran pemindaian (simulasi)</b>
      <svg viewBox="0 0 640 300" className="mt-2 w-full rounded-lg bg-slate-900">{Object.entries(PL).map(([n, p]) => <polygon key={n} points={p.map(([a, b]) => px(a, b).join(',')).join(' ')} fill="#1e3a5f" stroke="#334e75" />)}
        {st.map(r => { const [x, y] = px(r.lng, r.lat), t = r.Terverifikasi + r.Mencurigakan; return <g key={r.id}><circle cx={x} cy={y} r={6 + Math.sqrt(t) * 3} fill={r.Mencurigakan ? '#ef4444' : '#06b6d4'} fillOpacity=".55" stroke="#fff" /><text x={x} y={y - 14 - Math.sqrt(t) * 3} fill="#fff" fontSize="11" textAnchor="middle">{r.nama} ({t})</text></g> })}</svg>
      <p className="mt-1 text-xs text-slate-500">Merah = ada aktivitas mencurigakan. Data lokasi dummy; peta digambar lokal tanpa layanan eksternal.</p></div>
      <div className="card"><b className="text-sm text-navy">Verifikasi per wilayah</b><div className="h-64"><ResponsiveContainer><BarChart data={st}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="nama" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Legend /><Bar dataKey="Terverifikasi" stackId="a" fill="#06b6d4" /><Bar dataKey="Mencurigakan" stackId="a" fill="#ef4444" /></BarChart></ResponsiveContainer></div></div></div>
    <div className="mt-4"><Crud title="Wilayah simulasi" rows={db.regions} onSave={f => upsert('regions', f)} onDel={id => remove('regions', id)} init={{ lat: -6.2, lng: 106.8 }} fields={[{ k: 'nama', l: 'Nama wilayah' }, { k: 'lat', l: 'Latitude', t: 'number' }, { k: 'lng', l: 'Longitude', t: 'number' }]} /></div></div>
}

function Cases() {
  const { db, set, upsert, remove } = useDB(), [det, setDet] = useState(null)
  const rows = db.cases.map(c => ({ ...c, kode: db.codes.find(x => x.id === c.kodeId)?.kode })), c = det && rows.find(x => x.id === det)
  const revoke = () => set(x => ({ ...x, codes: x.codes.map(z => z.id === c.kodeId ? { ...z, status: 'Revoked', history: [...z.history, { tgl: new Date().toISOString().slice(0, 10), ket: 'Dicabut dari investigasi' }] } : z) }))
  return <div><Title>Alert & Investigasi</Title>
    <Crud title="Kasus investigasi" rows={rows} onSave={({ kode, ...f }) => upsert('cases', f)} onDel={id => remove('cases', id)} init={{ status: 'New', tgl: new Date().toISOString().slice(0, 10) }} act={r => <button className="p-1 text-accent" onClick={() => setDet(r.id)}><Eye size={15} /></button>}
      fields={[{ k: 'tgl', l: 'Tanggal', t: 'date' }, { k: 'kodeId', l: 'Kode', t: 'select', o: db.codes.map(x => [x.id, x.kode]) }, { k: 'status', l: 'Status', t: 'select', o: ['New', 'Investigating', 'Resolved'].map(s => [s, s]), badge: 1 }, { k: 'catatan', l: 'Catatan tindak lanjut' }]} />
    {c && <Modal title={'Kasus ' + (c.kode || '')} onClose={() => setDet(null)}><div className="space-y-2 text-sm"><div><Badge s={c.status} /> · {c.tgl}</div><div>{c.catatan}</div><b className="block pt-1">Riwayat pemindaian kode</b><ul className="divide-y">{db.scans.filter(s => s.kodeId === c.kodeId).map(s => <li key={s.id} className="flex justify-between py-1"><span>{dt(s.waktu)} · {rn(db, s.regionId)}</span><Badge s={s.hasil} /></li>)}</ul>
      <button className="btn2 !text-red-600" onClick={revoke}>Cabut kode ini (Revoked)</button></div></Modal>}</div>
}

function Data() {
  const { db, setDb } = useDB()
  const exp = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })); a.download = 'authenticode-data.json'; a.click() }
  const imp = e => { const f = e.target.files[0]; f && f.text().then(t => { try { const j = JSON.parse(t); if (!j.products || !j.codes || !j.scans) throw 0; setDb(j); alert('Import berhasil') } catch { alert('File JSON tidak valid') } }) }
  return <div><Title>Data & Pengaturan</Title><div className="card max-w-xl space-y-3 text-sm"><p>Data tersimpan di LocalStorage browser ini.</p><Disc /><div className="flex flex-wrap gap-2"><button className="btn" onClick={exp}>Export JSON</button><label className="btn2 cursor-pointer">Import JSON<input type="file" accept=".json" hidden onChange={imp} /></label><button className="btn2 !text-red-600" onClick={() => confirm('Reset semua data ke demo?') && setDb(seed())}>Reset demo data</button></div></div></div>
}

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/produk', 'Produk', Package], ['/kode', 'Kode Unik', QrCode], ['/verifikasi', 'Uji Verifikasi', Radar], ['/monitoring', 'Monitoring', Bell], ['/geo', 'Analitik Wilayah', MapIcon], ['/investigasi', 'Investigasi', ShieldAlert], ['/data', 'Data', Database]]
function Layout({ children }) {
  const [o, setO] = useState(false), { db } = useDB(), n = db.cases.filter(c => c.status === 'New').length
  return <div className="min-h-screen lg:flex"><aside className={'fixed inset-y-0 left-0 z-40 w-56 bg-navy p-4 text-white transition-transform lg:static lg:translate-x-0 ' + (o ? '' : '-translate-x-full')}>
    <div className="mb-6 text-xl font-bold">Authenti<span className="text-accent">Code</span></div>
    <nav className="space-y-1">{NAV.map(([to, l, I]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setO(false)} className={({ isActive }) => 'flex items-center gap-2 rounded-lg px-3 py-2 text-sm ' + (isActive ? 'bg-accent font-semibold text-navy' : 'hover:bg-white/10')}><I size={16} />{l}</NavLink>)}</nav>
    <Link to="/konsumen" className="mt-6 block text-xs text-slate-300 underline">Halaman konsumen</Link></aside>
    <div className="min-w-0 flex-1"><header className="flex items-center justify-between gap-2 border-b bg-white p-3"><div className="flex items-center gap-2"><button className="lg:hidden" onClick={() => setO(true)}><Menu /></button><b className="text-navy lg:hidden">AuthentiCode</b></div><Link to="/investigasi" className="flex items-center gap-1 text-sm text-navy"><Bell size={16} />{n > 0 && <span className="rounded-full bg-red-600 px-1.5 text-xs text-white">{n}</span>} kasus baru</Link></header>
      <div className="bg-cyan-50 px-4 py-1 text-center text-xs text-navy">Simulasi autentikasi berbasis data lokal, bukan sistem keamanan kriptografis.</div><main className="p-4">{children}</main></div></div>
}

export default function App() {
  const [db, setDb] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || seed() } catch { return seed() } })
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)) }, [db])
  const upsert = (k, it) => setDb(x => ({ ...x, [k]: it.id ? x[k].map(r => r.id === it.id ? it : r) : [...x[k], { ...it, id: U() }] }))
  const remove = (k, id) => setDb(x => ({ ...x, [k]: x[k].filter(r => r.id !== id) }))
  const pages = { '/': Dashboard, '/produk': Products, '/kode': Codes, '/verifikasi': Verify, '/monitoring': Monitoring, '/geo': Geo, '/investigasi': Cases, '/data': Data }
  return <Ctx.Provider value={{ db, setDb, set: setDb, upsert, remove }}><HashRouter><Routes>
    <Route path="/konsumen" element={<Verify pub />} /><Route path="/v/:kode" element={<Verify pub />} />
    {Object.entries(pages).map(([p, C]) => <Route key={p} path={p} element={<Layout><C /></Layout>} />)}<Route path="*" element={<Navigate to="/" />} /></Routes></HashRouter></Ctx.Provider>
}
