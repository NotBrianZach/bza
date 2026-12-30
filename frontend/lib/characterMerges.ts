import type { MergeSuggestion } from './queries/characters'

/**
 * Suggested merges, restated in terms of the characters that exist now.
 *
 * The suggestions are written by a model in one go and may overlap: "keep A,
 * merge B" beside "keep C, merge B". Accepting the first deletes B, so the
 * second has to be read as "keep C, merge A" or it does nothing. `mergedInto`
 * says where each merged character went.
 *
 * Names are taken from the ids, not from the model's text, because accepting a
 * suggestion acts on the ids and nothing asks the reader a second time.
 */
export function currentSuggestions(
  suggestions: MergeSuggestion[],
  characters: { id: number; name: string }[],
  mergedInto: Map<number, number> = new Map(),
): MergeSuggestion[] {
  const names = new Map(
    characters.filter(c => !mergedInto.has(c.id)).map(c => [c.id, c.name] as const),
  )
  const survivor = (id: number) => {
    let at = Number(id)
    while (mergedInto.has(at)) at = mergedInto.get(at)!
    return at
  }
  return suggestions.flatMap(s => {
    const primary = survivor(s.primary_id)
    if (!names.has(primary)) return []
    const ids = [...new Set((s.merge_ids ?? []).map(survivor))]
      .filter(id => id !== primary && names.has(id))
    if (ids.length === 0) return []
    return [{
      ...s,
      primary_id: primary,
      primary_name: names.get(primary)!,
      merge_ids: ids,
      merge_names: ids.map(id => names.get(id)!),
    }]
  })
}

/**
 * Accept the first `count` suggestions, in order. Stops at the first failure
 * and returns what is still left to accept, so the reader can try again.
 */
export async function acceptSuggestions(
  suggestions: MergeSuggestion[],
  characters: { id: number; name: string }[],
  count: number,
  merge: (primaryId: number, secondaryId: number) => Promise<void>,
  onProgress: (done: number) => void = () => {},
): Promise<{ left: MergeSuggestion[]; mergedInto: Map<number, number>; error: unknown }> {
  const mergedInto = new Map<number, number>()
  for (let i = 0; i < count; i++) {
    onProgress(i)
    const [now] = currentSuggestions([suggestions[i]], characters, mergedInto)
    try {
      for (const id of now?.merge_ids ?? []) {
        await merge(now.primary_id, id)
        mergedInto.set(id, now.primary_id)
      }
    } catch (error) {
      return { left: currentSuggestions(suggestions.slice(i), characters, mergedInto), mergedInto, error }
    }
  }
  return { left: currentSuggestions(suggestions.slice(count), characters, mergedInto), mergedInto, error: null }
}
