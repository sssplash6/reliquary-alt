import { useState } from 'react'
import { supabase, Word } from '../lib/supabase'
import { formatDistanceToNow } from 'date-fns'

type Props = {
  word: Word
  onUpdated: (w: Word) => void
  onDeleted: (id: string) => void
}

export default function WordCard({ word, onUpdated, onDeleted }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [bumping, setBumping] = useState(false)

  const bumpSighting = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setBumping(true)
    const newCount = word.sightings + 1
    const { data } = await supabase
      .from('words')
      .update({ sightings: newCount })
      .eq('id', word.id)
      .select()
      .single()
    setBumping(false)
    if (data) onUpdated(data as Word)
  }

  const deleteWord = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm(`Delete "${word.word}"?`)) return
    await supabase.from('words').delete().eq('id', word.id)
    onDeleted(word.id)
  }

  const dots = Array.from({ length: Math.max(5, word.sightings) }, (_, i) => i < word.sightings)

  return (
    <div
      onClick={() => setExpanded(e => !e)}
      style={{
        background: 'var(--surface)',
        border: `0.5px solid ${expanded ? 'var(--border2)' : 'var(--border)'}`,
        borderRadius: 14, padding: '14px 18px',
        cursor: 'pointer',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        boxShadow: expanded ? '0 2px 12px rgba(26,24,20,0.06)' : 'none'
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 18, fontWeight: 500, fontFamily: 'Lora, serif', color: 'var(--ink)' }}>
            {word.word}
          </span>
          <span style={{ fontSize: 11, color: 'var(--ink3)', fontFamily: 'DM Mono, monospace' }}>
            {word.pos}
          </span>
          {word.sightings > 2 && (
            <span style={{
              fontSize: 10, padding: '2px 7px', borderRadius: 10,
              background: '#fdf3e0', color: '#a0620a',
              fontFamily: 'sans-serif', whiteSpace: 'nowrap'
            }}>×{word.sightings} spotted</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {word.domain && (
            <span style={{
              fontSize: 11, padding: '2px 9px', borderRadius: 10,
              background: 'var(--accent-light)', color: 'var(--accent-text)',
              fontFamily: 'sans-serif', whiteSpace: 'nowrap'
            }}>{word.domain}</span>
          )}
          <button onClick={deleteWord} title="delete" style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 14, color: 'var(--ink3)', opacity: 0.5, padding: '0 2px',
            lineHeight: 1
          }}>✕</button>
        </div>
      </div>

      {/* Definition */}
      <p style={{ fontSize: 14, color: 'var(--ink2)', lineHeight: 1.65, marginTop: 6 }}>
        {word.definition}
      </p>

      {/* Expanded body */}
      {expanded && (
        <div style={{ marginTop: 14, borderTop: '0.5px solid var(--border)', paddingTop: 14 }}>
          {word.quote && (
            <blockquote style={{
              fontStyle: 'italic', fontSize: 14, color: 'var(--ink2)',
              lineHeight: 1.75, borderLeft: '2px solid var(--accent)',
              paddingLeft: 14, marginBottom: 8
            }}>
              "{word.quote}"
            </blockquote>
          )}
          {word.source && (
            <p style={{
              fontSize: 11, color: 'var(--ink3)', marginBottom: 12,
              fontFamily: 'sans-serif', letterSpacing: '0.02em'
            }}>
              — {word.source}
            </p>
          )}

          {word.my_sentence && (
            <div style={{ marginBottom: 14 }}>
              <p style={{
                fontSize: 10, color: 'var(--ink3)', textTransform: 'uppercase',
                letterSpacing: '0.07em', marginBottom: 5, fontFamily: 'sans-serif'
              }}>your sentence</p>
              <p style={{
                fontSize: 13, background: 'var(--surface2)', borderRadius: 8,
                padding: '9px 13px', lineHeight: 1.65, color: 'var(--ink)'
              }}>{word.my_sentence}</p>
            </div>
          )}

          {/* Sightings + actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              {dots.map((seen, i) => (
                <span key={i} style={{
                  width: 8, height: 8, borderRadius: '50%', display: 'inline-block',
                  background: seen ? 'var(--accent)' : 'var(--surface3)',
                  transition: 'background 0.2s'
                }} />
              ))}
            </div>
            <button
              onClick={bumpSighting}
              disabled={bumping}
              style={{
                fontSize: 11, padding: '4px 12px', borderRadius: 10,
                border: '0.5px solid var(--border2)',
                background: 'transparent', color: 'var(--ink3)',
                cursor: bumping ? 'default' : 'pointer',
                fontFamily: 'sans-serif',
                transition: 'border-color 0.15s, color 0.15s'
              }}
              onMouseOver={e => { (e.target as HTMLElement).style.borderColor = 'var(--accent)'; (e.target as HTMLElement).style.color = 'var(--accent)' }}
              onMouseOut={e => { (e.target as HTMLElement).style.borderColor = 'var(--border2)'; (e.target as HTMLElement).style.color = 'var(--ink3)' }}
            >
              {bumping ? '…' : '+ saw it again'}
            </button>
            <span style={{ fontSize: 11, color: 'var(--ink3)', fontFamily: 'sans-serif', marginLeft: 'auto' }}>
              {formatDistanceToNow(new Date(word.created_at), { addSuffix: true })}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
