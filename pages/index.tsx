import { useState, useEffect, useMemo } from 'react'
import Head from 'next/head'
import { supabase, Word } from '../lib/supabase'
import WordCard from '../components/WordCard'
import AddWordModal from '../components/AddWordModal'

export default function Home() {
  const [words, setWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'recent' | 'alpha' | 'sightings'>('recent')

  useEffect(() => {
    fetchWords()
  }, [])

  const fetchWords = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('words')
      .select('*')
      .order('created_at', { ascending: false })
    setWords((data as Word[]) || [])
    setLoading(false)
  }

  const domains = useMemo(() => {
    const d = new Set(words.map(w => w.domain).filter(Boolean))
    return ['all', ...Array.from(d).sort()]
  }, [words])

  const filtered = useMemo(() => {
    let list = [...words]
    if (activeFilter !== 'all') list = list.filter(w => w.domain === activeFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(w =>
        w.word.includes(q) || w.definition.toLowerCase().includes(q) ||
        w.source?.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'alpha') list.sort((a, b) => a.word.localeCompare(b.word))
    else if (sortBy === 'sightings') list.sort((a, b) => b.sightings - a.sightings)
    return list
  }, [words, activeFilter, search, sortBy])

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400000
    return {
      total: words.length,
      thisWeek: words.filter(w => new Date(w.created_at).getTime() > weekAgo).length,
      spottedAgain: words.filter(w => w.sightings > 1).length,
    }
  }, [words])

  const handleAdded = (w: Word) => setWords(prev => [w, ...prev])
  const handleUpdated = (w: Word) => setWords(prev => prev.map(x => x.id === w.id ? w : x))
  const handleDeleted = (id: string) => setWords(prev => prev.filter(x => x.id !== id))

  return (
    <>
      <Head>
        <title>Lexicon Vault</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📖</text></svg>" />
      </Head>

      <main style={{ maxWidth: 700, margin: '0 auto', padding: '2rem 1.25rem 5rem' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
              lexi<span style={{ color: 'var(--accent)' }}>con</span>
            </h1>
            <p style={{ fontSize: 12, color: 'var(--ink3)', fontFamily: 'sans-serif', marginTop: 2 }}>
              your personal vocabulary vault
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '9px 18px', borderRadius: 10, fontSize: 13,
              border: '0.5px solid var(--accent)',
              background: 'var(--accent)', color: '#fff',
              cursor: 'pointer', fontFamily: 'sans-serif',
              fontWeight: 500
            }}
          >
            + add word
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: '1.75rem' }}>
          {[
            { n: stats.total, label: 'words collected' },
            { n: stats.thisWeek, label: 'this week' },
            { n: stats.spottedAgain, label: 'spotted again' },
          ].map(({ n, label }) => (
            <div key={label} style={{
              background: 'var(--surface2)', borderRadius: 10,
              padding: '12px 16px'
            }}>
              <div style={{
                fontSize: 26, fontWeight: 500, lineHeight: 1.1,
                fontFamily: 'DM Mono, monospace', color: 'var(--ink)'
              }}>{n}</div>
              <div style={{
                fontSize: 10, color: 'var(--ink3)', marginTop: 3,
                fontFamily: 'sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em'
              }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="search words, definitions, sources…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', fontSize: 14,
            fontFamily: 'Lora, serif',
            border: '0.5px solid var(--border2)', borderRadius: 10,
            background: 'var(--surface)', color: 'var(--ink)',
            marginBottom: '1rem'
          }}
        />

        {/* Filters + Sort */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flex: 1 }}>
            {domains.map(d => (
              <button key={d} onClick={() => setActiveFilter(d)} style={{
                fontSize: 12, padding: '5px 13px', borderRadius: 20,
                border: '0.5px solid var(--border2)',
                background: activeFilter === d ? 'var(--accent)' : 'transparent',
                color: activeFilter === d ? '#fff' : 'var(--ink2)',
                cursor: 'pointer', fontFamily: 'sans-serif',
                transition: 'all 0.15s'
              }}>{d}</button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as typeof sortBy)}
            style={{
              fontSize: 12, padding: '5px 10px', borderRadius: 8,
              border: '0.5px solid var(--border2)',
              background: 'var(--surface)', color: 'var(--ink2)',
              fontFamily: 'sans-serif', cursor: 'pointer'
            }}
          >
            <option value="recent">recent</option>
            <option value="alpha">a → z</option>
            <option value="sightings">most spotted</option>
          </select>
        </div>

        {/* Words */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--ink3)', fontSize: 14 }}>
            loading your vault…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--ink3)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📖</div>
            <p style={{ fontSize: 14 }}>
              {words.length === 0
                ? 'your vault is empty — add your first word'
                : 'no words match this search'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(w => (
              <WordCard
                key={w.id}
                word={w}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <AddWordModal
          onClose={() => setShowModal(false)}
          onAdded={handleAdded}
        />
      )}
    </>
  )
}
