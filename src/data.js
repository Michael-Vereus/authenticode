export const KEY = 'authenticode_v1'
export const U = () => Math.random().toString(36).slice(2, 8)
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const genKode = () => 'AC-' + Array.from({ length: 8 }, () => CH[Math.floor(Math.random() * CH.length)]).join('').replace(/(.{4})/, '$1-')
const H = 36e5, D = 864e5
export function seed() {
  const now = Date.now(), iso = t => new Date(t).toISOString(), ds = t => iso(t).slice(0, 10)
  const R = [['Jakarta', -6.2, 106.82], ['Surabaya', -7.25, 112.75], ['Medan', 3.59, 98.67], ['Makassar', -5.15, 119.43], ['Denpasar', -8.65, 115.22]].map((x, i) => ({ id: 'R' + (i + 1), nama: x[0], lat: x[1], lng: x[2] }))
  const PR = [['Kopi Nusantara','Kopi Bubuk Premium','Makanan & Minuman'],['Madu Rimba','Madu Hutan Asli','Makanan & Minuman'],['Herbal Sehat','Minyak Telon Herbal','Kesehatan'],['Jamu Warisan','Jamu Kunyit Asam','Kesehatan'],['Aura','Parfum Aura 50ml','Kosmetik'],['LariKu','Sepatu Lari LariKu X1','Fashion'],['Heritage','Tas Kulit Heritage','Fashion'],['GlowUp','Serum Glow 30ml','Kosmetik'],['VitaPlus','Vitamin C Plus','Kesehatan'],['Teh Hijau ID','Teh Hijau Organik','Makanan & Minuman']]
    .map((x, i) => ({ id: 'P' + (i + 1), merek: x[0], nama: x[1], kategori: x[2], batch: `AB-2026-0${(i % 4) + 1}`, tglProduksi: ds(now - (120 - i * 9) * D), produsen: `PT Produsen ${x[0]}` }))
  const st = i => i < 10 ? 'Active' : i < 15 ? 'Verified' : i < 18 ? 'Flagged' : 'Revoked'
  const codes = Array.from({ length: 20 }, (_, i) => {
    const h = [{ tgl: ds(now - 40 * D), ket: 'Kode dibuat (Active)' }], s = st(i)
    if (s === 'Verified') h.push({ tgl: ds(now - (i * 2 - 8) * D), ket: 'Pemindaian pertama: Terverifikasi' })
    if (s === 'Flagged') h.push({ tgl: ds(now - (i - 12) * D), ket: 'Ditandai: pola pemindaian tidak wajar' })
    if (s === 'Revoked') h.push({ tgl: ds(now - 10 * D), ket: 'Kode dicabut oleh admin' })
    return { id: 'C' + i, kode: `AC-${(1000 + i * 137).toString(36).toUpperCase()}-${(50000 + i * 911).toString(36).toUpperCase()}`, productId: PR[i % 10].id, status: s, history: h }
  })
  const scans = []; let n = 0
  const add = (c, kode, t, r, hasil) => scans.push({ id: 'S' + n++, kodeId: c?.id || null, kode, waktu: iso(t), regionId: r, hasil })
  codes.slice(10, 15).forEach((c, j) => { const t = now - (j * 2 + 3) * D, r = R[j % 5].id; add(c, c.kode, t, r, 'Terverifikasi'); add(c, c.kode, t + H, r, 'Terverifikasi') })
  codes.slice(15, 18).forEach((c, j) => { const t = now - (j + 2) * D; for (let k = 0; k < 4; k++) add(c, c.kode, t + k * H, R[(j + k) % 5].id, k ? 'Tidak Wajar' : 'Terverifikasi') })
  codes.slice(18).forEach((c, j) => add(c, c.kode, now - 10 * D + j * H, R[j].id, 'Tidak Wajar'))
  for (let j = 0; j < 6; j++) add(null, `AC-FAKE-000${j + 1}`, now - (j * 3 + 1) * D, R[(j * 2) % 5].id, 'Tidak Dikenal')
  scans.sort((a, b) => a.waktu.localeCompare(b.waktu))
  const cases = [['C15','New','Pemindaian dari 4 wilayah dalam 3 jam.'],['C16','Investigating','Menghubungi tim distribusi untuk melacak batch.'],['C17','Resolved','Terbukti salah scan oleh reseller; kode kembali dipantau.'],['C18','Investigating','Kode dicabut; menelusuri sumber kemasan palsu.'],['C19','Resolved','Kemasan palsu ditarik dari toko, laporan ke tim legal.']]
    .map((x, i) => ({ id: 'K' + i, kodeId: x[0], status: x[1], catatan: x[2], tgl: ds(now - (6 - i) * D) }))
  return { products: PR, codes, scans, regions: R, cases }
}
