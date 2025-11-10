import { supabase } from '../lib/supabaseClient'

export type ProfileInput = {
  name?: string
  bio?: string
  location_city?: string
  timezone?: string
}

export async function updateProfile(input: ProfileInput) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { error } = await supabase.from('profiles').upsert({ id: user.id, ...input })
  if (error) throw error
}

export async function upsertSkillsAndRelations(teach: string[], learn: string[]) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const clean = (arr: string[]) => Array.from(new Set(arr.map(s => s.trim()).filter(Boolean)))
  const teachArr = clean(teach)
  const learnArr = clean(learn)

  // Upsert skills by name (unique)
  for (const name of [...teachArr, ...learnArr]) {
    const { error } = await supabase.from('skills').upsert({ name }, { onConflict: 'name' })
    if (error) throw error
  }

  // Fetch ids
  const { data: allSkills, error: fetchErr } = await supabase.from('skills').select('id, name').in('name', [...teachArr, ...learnArr])
  if (fetchErr) throw fetchErr

  const map = new Map(allSkills.map(s => [s.name, s.id]))

  // Insert relations
  const rows: { profile_id: string, skill_id: string, type: 'teach' | 'learn' }[] = []
  for (const n of teachArr) {
    const id = map.get(n); if (id) rows.push({ profile_id: user.id, skill_id: id, type: 'teach' })
  }
  for (const n of learnArr) {
    const id = map.get(n); if (id) rows.push({ profile_id: user.id, skill_id: id, type: 'learn' })
  }

  if (rows.length) {
    const { error: relErr } = await supabase.from('profile_skills').upsert(rows, { onConflict: 'profile_id,skill_id,type' })
    if (relErr) throw relErr
  }
}
