/**
 * What a group might meet to do, as OpenStreetMap tag filters.
 *
 * ── A CLOSED SET, AND THAT IS THE SECURITY PROPERTY ───────────────────────
 *
 * Overpass takes a query language powerful enough to scan a continent, so the
 * client picks a category BY NAME from this table and never supplies a filter.
 * Escaping a free-text category into a query language is the kind of fix that
 * works until it doesn't; not letting the string through at all is the kind
 * that keeps working.
 *
 * ── IT LIVES IN lib/ BECAUSE A ROUTE FILE CANNOT EXPORT IT ────────────────
 *
 * Next validates the export list of `app/**\/route.ts` and rejects anything
 * that is not a handler or a known config key, so this table could not be
 * shared from beside the handler that uses it. The page needs the labels to
 * draw the pickers and the route needs the filters to build the query; one
 * table in lib/ is how they stay the same list.
 *
 * Deliberately short. Forty categories is a list nobody reads; the long tail
 * is better served by the free-text constraints the suggestion pass takes
 * ("somewhere quiet enough to talk", "step-free", "not a chain").
 */

export interface PlaceKind {
  label: string
  /** Overpass element filters. Every one is a literal written here. */
  filters: string[]
}

export const PLACE_KINDS: Record<string, PlaceKind> = {
  cafe:      { label: 'Cafés',               filters: ['node["amenity"="cafe"]'] },
  food:      { label: 'Restaurants',         filters: ['node["amenity"="restaurant"]', 'node["amenity"="fast_food"]'] },
  drink:     { label: 'Pubs & bars',         filters: ['node["amenity"="pub"]', 'node["amenity"="bar"]'] },
  park:      { label: 'Parks',               filters: ['way["leisure"="park"]', 'node["leisure"="park"]'] },
  culture:   { label: 'Museums & galleries', filters: ['node["tourism"="museum"]', 'node["tourism"="gallery"]'] },
  library:   { label: 'Libraries',           filters: ['node["amenity"="library"]'] },
  cinema:    { label: 'Cinemas & theatres',  filters: ['node["amenity"="cinema"]', 'node["amenity"="theatre"]'] },
  sport:     { label: 'Sport & leisure',     filters: ['node["leisure"="sports_centre"]', 'node["leisure"="fitness_centre"]'] },
  coworking: { label: 'Coworking',           filters: ['node["amenity"="coworking_space"]', 'node["office"="coworking"]'] },
  station:   { label: 'Stations',            filters: ['node["railway"="station"]', 'node["public_transport"="station"]'] },
}

export const PLACE_KIND_IDS = Object.keys(PLACE_KINDS)

export interface Place {
  id: string
  name: string
  kind: string
  lat: number
  lon: number
  /** Street and town, when OSM has them. */
  detail?: string
  website?: string
  openingHours?: string
  /** OSM's `wheelchair` tag: yes / limited / no. Absent means unsurveyed. */
  wheelchair?: string
}
