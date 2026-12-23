import { useState } from 'react'
import c, { side } from '../weddingConfig'
import { Mandala } from './Deco'

const box = 'transition focus:shadow-[0_0_18px_#c5a05a88] w-full mt-1 rounded-md border border-gold bg-white p-3'
const ATTENDING = 'Joyfully attending'
const DECLINED = 'Unable to attend'
const MAX_GUESTS = 5
const MAX_PDF_BYTES = 3 * 1024 * 1024 // PDFs can't be shrunk in the browser
const MAX_IMAGE_SIDE = 1600 // px; plenty for reading an Aadhaar card

// Read a picked file into { name, type, data (base64, no prefix), preview }.
// Photos are resized and re-saved as JPEG so uploads stay small on mobile data.
async function prepareFile(file) {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF_BYTES) throw new Error('That PDF is over 3 MB. Please upload a smaller file or a photo.')
    const dataUrl = await new Promise((resolve, reject) => {
      const r = new FileReader()
      r.onload = () => resolve(r.result)
      r.onerror = () => reject(new Error('Could not read that file.'))
      r.readAsDataURL(file)
    })
    return { name: file.name, type: 'application/pdf', data: String(dataUrl).split(',')[1], preview: '' }
  }

  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('That photo format isn’t supported. Please upload a JPG, PNG or PDF.'))
      i.src = url
    })
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
    return { name: file.name, type: 'image/jpeg', data: dataUrl.split(',')[1], preview: dataUrl }
  } finally {
    URL.revokeObjectURL(url)
  }
}

// A valid Indian mobile number: exactly 10 digits starting with 6–9. Spaces, dashes and a leading
// +91 / 91 / 0 are allowed and stripped. Returns the 10 digits, or '' if invalid.
// (apps-script/Code.gs repeats this check on the server.)
function normalizePhone(raw) {
  let digits = String(raw || '').replace(/[\s-]/g, '')
  if (!/^\+?\d+$/.test(digits)) return ''
  digits = digits.replace(/^\+/, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return /^[6-9]\d{9}$/.test(digits) ? digits : ''
}

export default function RSVPSection() {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [attending, setAttending] = useState(ATTENDING)
  const [guests, setGuests] = useState(1)
  const [files, setFiles] = useState([]) // index = guest number - 1
  const [fileErrors, setFileErrors] = useState({})
  const [triedSubmit, setTriedSubmit] = useState(false)

  const isAttending = attending === ATTENDING
  const missing = isAttending
    ? Array.from({ length: guests }, (_, i) => i).filter((i) => !files[i])
    : []

  const changeGuests = (delta) => {
    const next = Math.min(MAX_GUESTS, Math.max(1, guests + delta))
    setGuests(next)
    setFiles((f) => f.slice(0, next)) // drop uploads for guests that were removed
  }

  async function pickFile(index, file) {
    if (!file) return
    setFileErrors((e) => ({ ...e, [index]: '' }))
    try {
      const prepared = await prepareFile(file)
      setFiles((f) => {
        const next = [...f]
        next[index] = prepared
        return next
      })
      setMsg('')
    } catch (err) {
      setFileErrors((e) => ({ ...e, [index]: err.message }))
    }
  }

  const removeFile = (index) =>
    setFiles((f) => {
      const next = [...f]
      next[index] = undefined
      return next
    })

  async function send(e) {
    e.preventDefault()
    const form = e.target
    const d = Object.fromEntries(new FormData(form))
    const { endpoint, whatsapp } = c.rsvp
    const name = String(d.name || '').trim()
    const phone = normalizePhone(d.phone)
    setTriedSubmit(true)

    if (!name) return setMsg('Please enter your name.')
    if (!phone) return setMsg('Please enter a valid 10-digit mobile number.')
    if (missing.length)
      return setMsg(
        `Aadhaar details are missing for ${missing.length === guests ? 'all guests' : `${missing.length} of ${guests} guests`}. Please upload one for each guest before sending.`,
      )

    const payload = {
      name,
      phone,
      attending,
      guests: isAttending ? guests : 0,
      driverAccommodation: isAttending && d.driver === 'on' ? 'Yes' : 'No',
      message: String(d.message || '').trim(),
      invite: side === 'groom' ? 'Groom' : 'Bride', // which invite link the guest used
      aadhaar: isAttending ? files.slice(0, guests).map(({ type, data }) => ({ type, data })) : [],
    }

    if (endpoint) {
      setBusy(true)
      setMsg('')
      try {
        // Google Apps Script can't answer CORS preflights, so send it as plain text
        const appsScript = /script\.google(usercontent)?\.com/.test(endpoint)
        const r = await fetch(endpoint, {
          method: 'POST',
          headers: appsScript ? { 'Content-Type': 'text/plain;charset=utf-8' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        })
        const res = await r.json().catch(() => ({}))
        if (!r.ok || res.ok === false) throw new Error(res.error || 'Request failed')
        setDone(true)
      } catch (err) {
        setMsg(err.message && err.message !== 'Request failed' ? err.message : 'Your RSVP was not sent. Please try again.')
      }
      setBusy(false)
    } else if (whatsapp) {
      const { aadhaar, ...text } = payload
      window.open(
        `https://wa.me/${whatsapp}?text=${encodeURIComponent(Object.entries(text).map(([k, v]) => k + ': ' + v).join('\n'))}`,
        '_blank',
      )
      setMsg('Press send in WhatsApp to complete your RSVP.')
    } else {
      setMsg('RSVP is not set up yet, so nothing was sent. Please contact the family directly.')
    }
  }

  return (
    <section className="px-4 sm:px-6 py-20 text-center">
      {/* Arch frame (same style as the portrait arches). Width follows the screen (92% of it,
          up to 40rem); height follows the content, so it grows/shrinks as upload rows appear
          or disappear. The top stays a semicircle at any width. */}
      <div className="relative mx-auto w-[min(92vw,40rem)]">
        <Mandala className="w-14 h-14 mx-auto -mb-7 relative z-10 bg-ivory rounded-full p-1 border border-gold/60" />
        <div className="arch bg-ivory/85 px-5 sm:px-9 pt-20 sm:pt-24 pb-10">
      <h2 className="h !mb-3">Will you join us?</h2>
      {c.rsvp.deadline && (
        <p className="font-display italic text-xl sm:text-2xl text-maroon/90 mb-8 leading-snug">
          Please let us know by
          <br />
          <strong className="font-bold">
            {/* "10th" -> 10<sup>th</sup> */}
            {String(c.rsvp.deadline).split(/(\d+)(st|nd|rd|th)\b/).map((part, i) =>
              i % 3 === 2 ? <sup key={i} className="text-[0.6em]">{part}</sup> : part,
            )}
          </strong>
        </p>
      )}
      {done ? (
        <p role="status" className="frame p-8 sm:p-10 font-display font-semibold text-2xl sm:text-3xl">
          ✦ Thank you. Your RSVP has been received. ✦
        </p>
      ) : (
        <form onSubmit={send} noValidate className="space-y-4 text-left">
          <label className="block">
            Your name
            <input name="name" autoComplete="name" className={box} />
          </label>
          <label className="block">
            Phone number
            <input
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="10-digit mobile number"
              maxLength={16}
              onChange={(e) => { e.target.value = e.target.value.replace(/[^\d+\s-]/g, '') }}
              className={box}
            />
          </label>

          <fieldset>
            <legend>Attendance</legend>
            <div className="grid grid-cols-2 gap-3 mt-1">
              {[ATTENDING, DECLINED].map((v) => (
                <label key={v} className="cursor-pointer">
                  <input
                    type="radio"
                    name="attending"
                    value={v}
                    checked={attending === v}
                    onChange={() => { setAttending(v); setMsg('') }}
                    className="peer sr-only"
                  />
                  <span className="block h-full text-center rounded-full border border-gold p-3 transition peer-checked:bg-maroon peer-checked:text-ivory peer-focus-visible:ring-4 ring-gold">
                    {v}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {isAttending && (
            <>
              <div>
                Guests attending
                <div className="flex items-center gap-4 mt-1">
                  <button type="button" aria-label="Fewer guests" onClick={() => changeGuests(-1)} className="btn !px-5 !py-2">−</button>
                  <output className="font-display font-semibold text-2xl sm:text-3xl w-10 text-center">{guests}</output>
                  <button type="button" aria-label="More guests" onClick={() => changeGuests(1)} className="btn !px-5 !py-2">+</button>
                </div>
              </div>

              {/* min-w-0: fieldsets otherwise grow to fit long file names instead of truncating them */}
              <fieldset className="min-w-0">
                <legend>Aadhaar card for each guest</legend>
                {c.rsvp.aadhaarNote && <p className="text-sm text-maroon/75 mt-1">{c.rsvp.aadhaarNote}</p>}
                <div className="space-y-3 mt-3">
                  {Array.from({ length: guests }, (_, i) => {
                    const f = files[i]
                    const flagged = triedSubmit && !f
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-3 rounded-md border bg-white p-3 ${flagged ? 'border-red-600 ring-1 ring-red-600' : 'border-gold'}`}
                      >
                        <div className="h-12 w-16 flex-none overflow-hidden rounded border border-gold/50 bg-ivory flex items-center justify-center text-xs text-maroon/60">
                          {f ? (f.preview ? <img src={f.preview} alt="" className="h-full w-full object-cover" /> : 'PDF') : '—'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">Guest {i + 1}</p>
                          <p className={`text-sm truncate ${f ? 'text-maroon/80' : flagged ? 'text-red-700' : 'text-maroon/60'}`}>
                            {f ? <span title={f.name}>{f.name}</span> : flagged ? 'Aadhaar missing' : 'No file chosen'}
                          </p>
                          {fileErrors[i] && <p className="text-sm text-red-700">{fileErrors[i]}</p>}
                        </div>
                        <label className="btn relative flex-none whitespace-nowrap !px-4 !py-2 text-sm cursor-pointer">
                          {f ? 'Change' : 'Upload'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            className="sr-only"
                            aria-label={`Upload Aadhaar for guest ${i + 1}`}
                            onChange={(ev) => { pickFile(i, ev.target.files[0]); ev.target.value = '' }}
                          />
                        </label>
                        {f && (
                          <button type="button" onClick={() => removeFile(i)} aria-label={`Remove Aadhaar for guest ${i + 1}`} className="flex-none text-maroon/60 hover:text-maroon px-1 text-xl leading-none">
                            ×
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </fieldset>

              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" name="driver" className="mt-1.5 h-5 w-5 flex-none accent-maroon" />
                <span>We will need accommodation for our driver</span>
              </label>
            </>
          )}

          <label className="block">
            Message (optional)
            <textarea name="message" rows="3" className={box} />
          </label>
          <button disabled={busy || missing.length > 0} className="btn w-full justify-center">{busy ? 'Sending…' : 'Send RSVP'}</button>
          {missing.length > 0 && (
            <p className="text-center text-sm text-maroon/75 -mt-2">
              {guests === 1
                ? 'Please upload an Aadhaar for your guest.'
                : missing.length === guests
                  ? `Please upload an Aadhaar for ${guests === 2 ? 'both guests' : `all ${guests} guests`}.`
                  : missing.length === 1
                    ? `Please upload an Aadhaar for guest ${missing[0] + 1}.`
                    : `Please upload an Aadhaar for guests ${missing.map((i) => i + 1).join(', ').replace(/, (\d+)$/, ' and $1')}.`}
            </p>
          )}
          <p role="status" className="text-center">{msg}</p>
        </form>
      )}
        </div>
      </div>
    </section>
  )
}
