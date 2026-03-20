import type { NextApiRequest, NextApiResponse } from 'next'

const POS_MAP: Record<string, string> = {
  adjective: 'adj.',
  noun: 'n.',
  verb: 'v.',
  adverb: 'adv.',
  pronoun: 'other',
  preposition: 'other',
  conjunction: 'other',
  interjection: 'other',
  'noun phrase': 'n. phrase',
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const { word } = req.body
  if (!word || typeof word !== 'string') return res.status(400).json({ error: 'word required' })

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim().toLowerCase())}`
    )

    if (response.status === 404) {
      return res.status(200).json({
        definition: 'Word not found — check spelling',
        pos: 'other',
        domain: '',
        etymology: '',
        example: '',
      })
    }

    if (!response.ok) {
      return res.status(500).json({ error: 'Dictionary API error' })
    }

    const data = await response.json()
    const entry = data[0]

    // Pick best meaning — prefer one with a definition and example
    let bestMeaning = entry.meanings?.[0]
    for (const m of entry.meanings || []) {
      if (m.definitions?.[0]?.example) { bestMeaning = m; break }
    }

    const def = bestMeaning?.definitions?.[0]
    const rawPos = bestMeaning?.partOfSpeech || ''
    const pos = POS_MAP[rawPos] || 'other'

    // etymology from phonetics/origin field if available
    const etymology = entry.origin || ''

    // example sentence
    const example = def?.example || ''

    // Best definition — use synonyms hint to guess domain loosely
    const definition = def?.definition || 'No definition found.'

    return res.status(200).json({
      pos,
      definition,
      etymology,
      example,
      domain: '',   // free API doesn't classify domain — user fills this
    })
  } catch (err) {
    return res.status(500).json({ error: 'Network error calling dictionary API' })
  }
}
