/** Selected values per filter prop, e.g. `{ weapon: ["weapon_ak47"] }`. */
export type FilterValues = Record<string, string[]>

export interface FilterOption {
    id: string | null
    name: string
}

export interface Filter {
    prop: string
    name: string
    type: "multi-select"
    options: FilterOption[]
    // Set by tabs only, not shown in the panel or as a chip
    hidden?: boolean
}

export interface ListQuery {
    search: string
    filters: FilterValues
}

export interface ListResult {
    items: Item[]
    filters: Filter[]
}

export type QueryFunction = (query: ListQuery) => Promise<ListResult>

/** `{ id, name }` reference to another entity (weapon, team, crate, …). */
export interface Ref {
    id: string
    name: string
}

/** Reference that also has an image (crate, collection, skin, …). */
export interface ImageRef extends Ref {
    image: string
}

export interface Rarity extends Ref {
    color: string
}

export interface RelatedItem extends ImageRef {
    rarity?: Rarity
}

/**
 * An item from team-fortress-api. The API returns many item shapes (weapons,
 * cosmetics, crates, …); the fields the UI reads are typed here.
 * Anything else stays `unknown` and must be narrowed before use — the
 * generic filter code reads arbitrary props by name.
 */
export interface Item {
    id: string
    name: string
    description?: string | null
    image?: string
    market_hash_name?: string | null
    market_qualities?: string[]
    market_series?: number[] | null
    rarity?: Rarity | null
    type?: string | null
    weapon?: Ref | null
    wears?: Ref[]
    wear?: Ref
    crates?: ImageRef[]
    collections?: ImageRef[]
    contains?: RelatedItem[]
    first_sale_date?: string | null
    def_index?: string | number | null
    original?: { item_name?: string; image_inventory?: string } | null
    [key: string]: unknown
}

/** What the detail view renders, built from an Item. */
export interface ItemDetail {
    id: string
    name: string
    description: string
    crates?: ImageRef[]
    keys?: ImageRef[]
    collections?: ImageRef[]
    contains?: RelatedItem[]
    wears?: Ref[]
    image: string
    market_hash_name: string
    // Name to search marketplaces with when there is no exact listing name
    // (a skin as a whole, not one wear).
    market_search?: string
    variants?: ImageRef[]
    image_inventory: string
}
