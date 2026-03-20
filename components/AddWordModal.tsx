import { useState, useEffect, useRef } from 'react'
import { supabase, Word } from '../lib/supabase'

type Props = {
  onClose: () => void
  onAdded: (w: Word) => void
}

const POS_OPTIONS = ['adj.', 'n.', 'v.', 'adv.', 'n. phrase', 'other']
const DOMAIN_SUGGESTIONS = ['literary', 'academic', 'scientific', 'legal', 'archaic', 'philosophical', 'technical', 'colloquial', 'medical', 'formal']

type EnrichStatus = 'idle' | 'loading' | 'done' | 'error'

export default function AddWordModal({ onClose, onAdded }: Props) {
  const [form, setForm] = useState({
    word: '', pos: 'adj.', definition: '', quote: '',
    source: '', domain: '', my_sentence: '', etymology: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [enrichStatus, setEnrichStatus] = useState<EnrichStatus>('idle')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const set = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    if (k === 'word') setEnrichStatus('idle')
  }

  useEffect(() => {
    const word = form.word.trim()
    if (word.length < 3) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => enrich(word), 650)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [form.word])

  const enrich = async (word: string) => {
    setEnrichStatus('loading')
    try {
      const res = await fetch('/api/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word })
      })
      const data = await res.json()
      if (!res.ok) { setEnrichStatus('error'); return }
      setForm(f => ({
        ...f,
        pos: data.pos || f.pos,
        definition: data.definition || f.definition,
        domain: data.domain || f.domain,
        etymology: data.etymology || '',
        quote: f.quote || data.example || '',
      }))
      setEnrichStatus('done')
    } catch {
      setEnrichStatus('error')
    }
  }

  const handleSave = async () => {
    if (!form.word.trim()) { setError('Word is required.'); return }
    if (!form.definition.trim()) { setError('Definition is required.'); return }
    setSaving(true)
    const { data, error: err } = await supabase
      .from('words')
      .insert([{
        word: form.word.trim().toLowerCase(),
        pos: form.pos,
        definition: form.definition,
        quote: form.quote,
        source: form.source,
        domain: form.domain,
        my_sentence: form.my_sentence,
        sightings: 1
      }])
      .select()
      .single()
    setSaving(false)
    if (err) { setError(err.message); return }
    onAdded(data as Word)
    onClose()
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(26,24,20,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem'
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)', borderRadius: 16,
        border: '0.5px solid var(--border2)', padding: '1.75rem',
        width: '100%', maxWidth: 520, maxHeight: '92vh', overflowY: 'auto'
      }} onClick={e => e.stopPropagation()}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: 18, fontWeight: 500, fontFamily: 'Lora, serif' }}>capture a word</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, color: 'var(--ink3)', cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>

        {error && <p style={{ color: '#c0392b', fontSize: 13, marginBottom: 12 }}>{error}</p>}

        <Field label="word *">
          <div style={{ position: 'relative' }}>
            <input
              value={form.word}
              onChange={e => set('word', e.target.value)}
              placeholder="type a word — fields fill automatically…"
              autoFocus
              style={{ ...inputStyle, paddingRight: enrichStatus === 'loading' ? 40 : 12 }}
            />
            {enrichStatus === 'loading' && (
              <div style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
                    <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.75s" repeatCount="indefinite"/>
                  </path>
                </svg>
              </div>
            )}
          </div>
          <div style={{ minHeight: 22, marginTop: 5, display: 'flex', alignItems: 'center', gap: 8 }}>
            {enrichStatus === 'done' && (
              <>
                <span style={{ fontSize: 11, color: '#2a7a4a', fontFamily: 'sans-serif' }}>✦ AI filled · edit freely</span>
                <button onClick={() => enrich(form.word.trim())} style={{
                  fontSize: 11, padding: '1px 8px', borderRadius: 6,
                  border: '0.5px solid #2a7a4a', background: 'transparent',
                  color: '#2a7a4a', cursor: 'pointer'
                }}>↻ redo</button>
              </>
            )}
            {enrichStatus === 'error' && (
              <span style={{ fontSize: 11, color: '#a03030', fontFamily: 'sans-serif' }}>couldn't look up · fill manually</span>
            )}
          </div>
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="part of speech">
            <select value={form.pos} onChange={e => set('pos', e.target.value)} style={inputStyle}>
              {POS_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="domain / vibe">
            <input value={form.domain} onChange={e => set('domain', e.target.value)}
              placeholder="literary, legal…" style={inputStyle} list="domain-list" />
            <datalist id="domain-list">
              {DOMAIN_SUGGESTIONS.map(d => <option key={d} value={d} />)}
            </datalist>
          </Field>
        </div>

        <Field label="definition *">
          <textarea value={form.definition} onChange={e => set('definition', e.target.value)}
            placeholder="auto-filled once you type a word…"
            style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} />
        </Field>

        {form.etymology && (
          <Field label="etymology">
            <input value={form.etymology} onChange={e => set('etymology', e.target.value)} style={inputStyle} />
          </Field>
        )}

        <Field label="sentence where you found it">
          <textarea value={form.quote} onChange={e => set('quote', e.target.value)}
            placeholder="paste the actual sentence from your book or article…"
            style={{ ...inputStyle, minHeight: 72, resize: 'vertical' }} />
        </Field>

        <Field label="source">
          <input value={form.source} onChange={e => set('source', e.target.value)}
            placeholder="e.g.  Moby Dick, ch. 3  or  The Economist, Jan 2025"
            style={inputStyle} />
        </Field>

        <Field label="your own sentence (optional but powerful)">
          <textarea value={form.my_sentence} onChange={e => set('my_sentence', e.target.value)}
            placeholder="use the word yourself — this cements it best"
            style={{ ...inputStyle, minHeight: 64, resize: 'vertical' }} />
        </Field>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <button onClick={onClose} style={cancelBtnStyle}>cancel</button>
          <button onClick={handleSave} disabled={saving || enrichStatus === 'loading'} style={{
            ...saveBtnStyle,
            opacity: enrichStatus === 'loading' ? 0.6 : 1,
            cursor: enrichStatus === 'loading' ? 'default' : 'pointer'
          }}>
            {saving ? 'saving…' : 'save to vault'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{
        display: 'block', fontSize: 10, color: 'var(--ink3)',
        textTransform: 'uppercase', letterSpacing: '0.07em',
        marginBottom: 5, fontFamily: 'sans-serif'
      }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  fontFamily: 'Lora, serif',
  border: '0.5px solid var(--border2)',
  borderRadius: 8, background: 'var(--surface)', color: 'var(--ink)'
}

const cancelBtnStyle: React.CSSProperties = {
  padding: '8px 18px', fontSize: 13, borderRadius: 8,
  border: '0.5px solid var(--border2)',
  background: 'transparent', color: 'var(--ink2)', cursor: 'pointer',
  fontFamily: 'sans-serif'
}

const saveBtnStyle: React.CSSProperties = {
  padding: '8px 20px', fontSize: 13, borderRadius: 8,
  border: '0.5px solid var(--accent)',
  background: 'var(--accent)', color: '#fff',
  fontFamily: 'sans-serif', fontWeight: 500
}
