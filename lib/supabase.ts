import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Word = {
  id: string
  word: string
  pos: string
  definition: string
  quote: string
  source: string
  domain: string
  my_sentence: string
  sightings: number
  created_at: string
}
