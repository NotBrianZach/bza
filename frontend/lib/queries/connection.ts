import { supabase } from '../supabase'
import { getGame, isPuzzle } from '../connection/games'
import { resolveMedia } from '../connection/media'
import { resolveRelations } from '../connection/relations'
import {
  normalizeTuning, setFrom, setKindFrom, startingTuning, type Tuning,
} from '../connection/tuning'
import { requestableSetMedia } from '../connection/puzzles'
import { MAX_AUTO_TITLE } from '../connection/naming'
import type {
  ConnectionClaim, ConnectionSession, ConnectionTurn, MediumId,
} from '../connection/types'

/**
 * Connection-game session storage.
 *
 * Reads and writes go straight to Supabase under RLS, like the rest of the query
 * layer — the only server routes the section needs are the one that plays a turn
 * (it holds an API key) and the ones that search a catalogue (they hold a shared
 * rate limit).
 *
 * The tables are still named `listen_sessions` / `listen_turns`. Renaming them
 * would cost a migration plus four RLS policies and buy nothing a reader of this
 * file can see.
 */
/**
 * A share token: 18 random bytes as base64url.
 *
 * base64url rather than base64 because this goes in a path segment, and `+` and
 * `/` would need escaping there — a token that survives a copy-paste intact is
 * most of what a share link has to do.
 */
function shareToken(): string {
  const bytes = new Uint8Array(18)
  crypto.getRandomValues(bytes)
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export const connectionQueries = {
  /** Live games, most recently played first. Trashed ones are excluded here
   *  rather than by every caller, so forgetting the filter is not possible. */
  async listSessions(limit = 30): Promise<ConnectionSession[]> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data, error } = await supabase
      .from('listen_sessions')
      .select('*')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .order('updated_at', { ascending: false })
      .limit(limit)
    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ConnectionSession[]
  },

  /** What is in the trash, most recently trashed first. */
  async listTrashedSessions(limit = 30): Promise<ConnectionSession[]> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data, error } = await supabase
      .from('listen_sessions')
      .select('*')
      .eq('user_id', user.id)
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false })
      .limit(limit)
    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ConnectionSession[]
  },

  /**
   * Start a game.
   *
   * `available` is the media list from /api/offerings/media — the client cannot
   * know whether the film & TV credential is present, so the server tells it and
   * the session records the intersection. The scope is snapshotted for the same
   * reason the rules are: a game in progress should not silently change shape
   * when the build does.
   */
  async createSession(
    gameId: string,
    available: MediumId[],
    title?: string,
    /**
     * How many turns to play to. Undefined is open-ended, which is what every
     * game created before migration 78 was and what the picker still defaults to.
     *
     * Chosen at creation and never afterwards, like `rules` and the starting
     * tuning, and for the same reason: a limit that could be moved mid-game is
     * not a limit, it is a suggestion with extra steps.
     */
    turnLimit?: number,
    /**
     * What a Common Thread set should be drawn from, carried over from the last
     * game this browser played — `getSetRequest()` in lib/setStore.ts.
     *
     * Passed in rather than read here, which is the division `djStore` keeps: this
     * module is the query layer and runs in the browser, but it has no business
     * knowing that a preference lives in localStorage. It is handed a request and
     * applies it.
     *
     * Optional, and absent behaves exactly as before. That is deliberate rather
     * than lax — a caller that forgets simply creates a game with no standing
     * request, which is the old behaviour and not a broken one. Both call sites
     * pass it, and a test asserts they do, because the failure of only one passing
     * it is a feature that works from one entry point and not the other.
     */
    setRequest?: { setIn?: MediumId[]; setKind?: string },
  ): Promise<ConnectionSession> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Sign in to start a game')

    const def = getGame(gameId)
    if (!def) throw new Error(`Unknown game "${gameId}"`)

    const wanted = resolveMedia(def.media)
    const media = wanted.filter(m => available.includes(m))
    if (media.length === 0) throw new Error('None of this game’s media are available right now')

    const { data, error } = await supabase
      .from('listen_sessions')
      .insert({
        user_id: user.id,
        mode: gameId,
        title: title?.trim() || def.name,
        rules: {
          offeringIs: def.offeringIs,
          judge: def.judge,
          pieces: def.pieces,
          replyRule: def.replyRule,
          declaredRelation: def.declaredRelation,
        },
        media,
        relations: resolveRelations(def.relations),
        world_state: def.seedWorld,
        // The default weighting, not the empty object — see `startingTuning`.
        // Computed against this session's own `media` rather than stored as a
        // constant, since that list is already an intersection with what this
        // deployment can serve. It is written at creation and never applied
        // afterwards, so a game in progress keeps whatever it has.
        /*
         * The remembered set request is folded in HERE, on top of the default,
         * rather than inside `startingTuning` — that function is the registry's
         * answer to "what is a new game of these media", and a browser's history
         * is not part of that answer. It is also why this is applied through
         * `setFrom` and `setKindFrom` instead of being spread in: those narrow
         * against this session's own media and delete the keys rather than
         * storing empties, so a remembered request for a medium this game does
         * not play lands as no request at all instead of as a request nothing
         * can serve.
         *
         * `requestableSetMedia` and not `media`, because the open medium is
         * absent from every list derived from `MEDIUM_LIST` and would otherwise
         * be the one thing that could never be remembered.
         */
        tuning: ((): Tuning => {
          const start = startingTuning(media, def.coreMedia ?? [])
          const asked = setRequest?.setIn ?? []
          const kind = setRequest?.setKind ?? ''
          /*
           * Only a game that lays sets, and the guard is not tidiness.
           *
           * `setIn` and `setKind` are read by exactly one route, and writing them
           * onto a game that has no sets would be inert in the engine and visible
           * in the interface: `isStarting` compares both fields, so a brand-new
           * game of Tag would read as modified and show a reset button for a
           * change nobody made. A remembered Common Thread preference is not a
           * fact about Tag.
           */
          if (!isPuzzle(def) || (asked.length === 0 && !kind)) return start
          return setKindFrom(
            setFrom(start, asked, requestableSetMedia(media)),
            kind,
          )
        })(),
        // Omitted rather than written as null when open-ended, so the column's
        // default is the thing that decides and there is one fewer way for a
        // client to accidentally assert "no limit" as a value.
        ...(typeof turnLimit === 'number' && turnLimit > 0 ? { turn_limit: turnLimit } : {}),
        /**
         * NO `share_token`. A new game is PRIVATE, and the column's null is
         * what says so.
         *
         * THIS REVERSES A DELIBERATE DECISION, so the argument it reverses is
         * worth keeping. Migration 78 minted a token on every create under the
         * heading "shareable from the start": sharing had been a switch you
         * had to find first, which made showing somebody a chain a two-step
         * job — notice the button, then copy — and a connection game is a "do
         * you see what I see", so a link is what the thing is for and ought to
         * exist before you want it. Several of the games are explicitly
         * arguing with somebody; Chain, Counterpoint, Prediction and Common
         * Thread all put a claim or a ruling in front of you to disagree with.
         *
         * That argument was right about the friction and wrong about whose
         * call it is. Everything it said about the exposure still holds —
         * UNLISTED, not published: 144 bits of base64url, matched server-side
         * against one row, indexed nowhere, linked from nothing, and the route
         * that serves it withholds `user_id`, `tuning` and the token itself,
         * so a holder reads the exchanges and not the account. Nobody reaches
         * it without the link. The problem is not that the link is reachable.
         * It is that it EXISTED WITHOUT BEING ASKED FOR, and "a link to your
         * game is out there" is a sentence a person should have said yes to
         * even when the link is unguessable.
         *
         * THE FRICTION IT WAS BUYING COSTS ONE CLICK, not two, and that is why
         * this is affordable. `BoardHeader` already draws both states — the
         * button reads "Share" with no token and "Copy link" with one — and
         * `ConnectionBoard.toggleShare` mints AND copies in the same handler.
         * So the two-step the original decision was avoiding never comes back:
         * press Share, the link is on the clipboard. `ShareBar` with its
         * revoke appears once a token exists, exactly as before.
         *
         * EXISTING GAMES ARE UNTOUCHED. 47 of the 81 rows live when this
         * landed carry a token minted under the old default. Nulling them
         * would kill links their owners may have genuinely sent, which is a
         * louder failure than the one this fixes — a link that stops working
         * is worse than a link nobody asked for. They keep theirs; the revoke
         * in `ShareBar` is how any of them opts out.
         */
      })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data as unknown as ConnectionSession
  },

  async getSession(id: string): Promise<ConnectionSession | null> {
    const { data, error } = await supabase
      .from('listen_sessions')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return (data as unknown as ConnectionSession) ?? null
  },

  /**
   * The rhymes the player has claimed in this game, oldest first.
   *
   * Read directly under RLS like everything else here; only the *ruling* needs a
   * server route, because that is the part that holds an API key.
   */
  async getClaims(sessionId: string): Promise<ConnectionClaim[]> {
    const { data, error } = await supabase
      .from('listen_claims')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ConnectionClaim[]
  },

  async getTurns(sessionId: string): Promise<ConnectionTurn[]> {
    const { data, error } = await supabase
      .from('listen_turns')
      .select('*')
      .eq('session_id', sessionId)
      .order('turn_index', { ascending: true })
    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ConnectionTurn[]
  },

  async finishSession(id: string): Promise<void> {
    const { error } = await supabase
      .from('listen_sessions')
      .update({ status: 'finished', updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw new Error(error.message)
  },

  /**
   * Move a game to the trash.
   *
   * `updated_at` is deliberately left alone: the trash is ordered by
   * `deleted_at`, and bumping updated_at would mean a restored game jumped to
   * the top of "your games" as if it had just been played.
   */
  async trashSession(id: string): Promise<void> {
    const { error } = await supabase
      .from('listen_sessions')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw new Error(error.message)
  },

  /** Take a game back out of the trash, exactly where it was. */
  async restoreSession(id: string): Promise<void> {
    const { error } = await supabase
      .from('listen_sessions')
      .update({ deleted_at: null })
      .eq('id', id)
    if (error) throw new Error(error.message)
  },

  /**
   * Permanently delete one game. Cascades to its turns, so the chain is gone —
   * this is the only destructive call in the file, and the trash exists so that
   * nothing reaches it by accident.
   */
  async deleteSession(id: string): Promise<void> {
    const { error } = await supabase.from('listen_sessions').delete().eq('id', id)
    if (error) throw new Error(error.message)
  },

  /**
   * Permanently delete everything in the trash.
   *
   * Scoped by user_id as well as by deleted_at. RLS would stop a cross-user
   * delete anyway, but a `delete` whose only predicate is "trashed" is the kind
   * of statement that becomes wrong the moment a policy is loosened.
   */
  async emptyTrash(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase
      .from('listen_sessions')
      .delete()
      .eq('user_id', user.id)
      .not('deleted_at', 'is', null)
    if (error) throw new Error(error.message)
  },

  /**
   * Save the weighting. Fire-and-forget from the controls, because the turn route
   * is also sent the current value and persists it — so a save that loses a race
   * with a move costs nothing, and the move still plays under what the controls
   * said when it was taken.
   *
   * `media` is needed to canonicalise: a weight for a medium this session does not
   * play would mute nothing and should not be stored.
   */
  async saveTuning(id: string, tuning: Tuning, media: MediumId[]): Promise<void> {
    const { error } = await supabase
      .from('listen_sessions')
      .update({ tuning: normalizeTuning(tuning, media) as any })
      .eq('id', id)
    if (error) throw new Error(error.message)
  },

  /**
   * Turn sharing on or off for one game.
   *
   * A switch, not a copy: the token points at the live row, so a game that is
   * still being played keeps updating for whoever holds the link, and turning it
   * off makes every existing link dead rather than stale. That is the honest
   * shape for this — a "share" that forked a snapshot would quietly diverge from
   * the game it claimed to be.
   *
   * The token is minted in the browser from `crypto.getRandomValues`, which is
   * the same source `crypto.randomUUID` draws on and is available in every
   * runtime this app targets. 18 bytes is 144 bits of base64url: not a secret
   * worth attacking, and far past guessing.
   *
   * `updated_at` is deliberately untouched. Sharing a game is not playing it, and
   * bumping it would push the game to the top of "your games" as though a turn
   * had been taken — the same reasoning as `trashSession`.
   */
  async setShared(id: string, on: boolean): Promise<string | null> {
    const token = on ? shareToken() : null
    const { error } = await supabase
      .from('listen_sessions')
      .update({ share_token: token })
      .eq('id', id)
    if (error) throw new Error(error.message)
    return token
  },

  /**
   * Rename a game. Scoped by RLS — `own listen sessions` is
   * `auth.uid() = user_id` with a matching CHECK, so no user_id filter is
   * needed here and one would not add protection.
   *
   * The empty guard is in this function rather than only at the call sites: it
   * had none while it was dead code, both current callers happen to check, and a
   * third would have been one keystroke from writing a nameless game. Clearing
   * the field is a cancel everywhere it is offered.
   */
  async renameSession(id: string, title: string): Promise<void> {
    const next = title.trim().slice(0, MAX_AUTO_TITLE)
    if (!next) return
    const { error } = await supabase
      .from('listen_sessions')
      .update({ title: next, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw new Error(error.message)
  },
}

/**
 * Saved partner settings — see supabase/setup/56_connection_presets.sql.
 *
 * A preset is a copy of a tuning under a name, not a reference to one. Recalling
 * it writes its values onto the session and the two then diverge, which is the
 * same rule `rules` follows: a game in progress does not change shape because
 * something elsewhere was edited.
 */
export interface ConnectionPreset {
  id: string
  user_id: string
  name: string
  tuning: unknown
  media: MediumId[]
  created_at: string
  updated_at: string
  used_at: string | null
}

export const presetQueries = {
  /** Every preset, most recently used first. Ordering matters — see `fuzzySearch`. */
  async list(): Promise<ConnectionPreset[]> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data, error } = await supabase
      .from('connection_presets')
      .select('*')
      .eq('user_id', user.id)
      .order('used_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ConnectionPreset[]
  },

  /**
   * Save, or overwrite the one with this name.
   *
   * Upsert on the case-insensitive unique index, because "save" on a name that is
   * already taken means "update that one" to everyone who has ever used a
   * settings dialog. The tuning is normalized first so a preset can never hold a
   * value the live controls would reject.
   */
  async save(name: string, tuning: Tuning, media: MediumId[]): Promise<ConnectionPreset> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Sign in to save a preset')

    const trimmed = name.trim()
    if (!trimmed) throw new Error('Give the preset a name')

    const payload = {
      user_id: user.id,
      name: trimmed,
      tuning: normalizeTuning(tuning, media) as any,
      media,
      updated_at: new Date().toISOString(),
    }

    // onConflict names the index's columns. `lower(name)` is an expression index,
    // which PostgREST cannot target, so the existing row is looked up by hand and
    // updated — one extra round trip on a rare action, in exchange for the
    // case-insensitive behaviour the list actually needs.
    const existing = await presetQueries.findByName(trimmed)
    if (existing) {
      const { data, error } = await supabase
        .from('connection_presets')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return data as unknown as ConnectionPreset
    }

    const { data, error } = await supabase
      .from('connection_presets')
      .insert(payload)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data as unknown as ConnectionPreset
  },

  /** Case-insensitive lookup, so "save" can tell overwrite from create. */
  async findByName(name: string): Promise<ConnectionPreset | null> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    const { data, error } = await supabase
      .from('connection_presets')
      .select('*')
      .eq('user_id', user.id)
      .ilike('name', name.trim())
      .maybeSingle()
    if (error) throw new Error(error.message)
    return (data as unknown as ConnectionPreset) ?? null
  },

  /**
   * Mark one as just used. Fire-and-forget from the UI: it only affects the
   * order of a list the player is looking at, so losing the write costs nothing
   * worth a spinner.
   */
  async touch(id: string): Promise<void> {
    await supabase
      .from('connection_presets')
      .update({ used_at: new Date().toISOString() })
      .eq('id', id)
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('connection_presets').delete().eq('id', id)
    if (error) throw new Error(error.message)
  },
}

/** Media this deployment can serve. Cached per page load; it cannot change under us. */
let _mediaPromise: Promise<MediumId[]> | null = null
export function fetchAvailableMedia(): Promise<MediumId[]> {
  if (!_mediaPromise) {
    _mediaPromise = fetch('/api/offerings/media')
      .then(r => r.json())
      .then(d => (Array.isArray(d?.media) ? d.media as MediumId[] : ['music' as MediumId]))
      .catch(() => ['music' as MediumId])
  }
  return _mediaPromise
}
