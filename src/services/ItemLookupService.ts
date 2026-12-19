import { apiUrl, fetchApiFile } from "./api"
import { pageOfId } from "./pages"
import { normalize } from "./tf"
import type { Item, ImageRef, ItemDetail } from "../types"

// A wear is "<item id>_<wear index>"

export function apiFileUrl(id: string): string | null {
    const page = pageOfId(id)
    return page ? apiUrl(page.file) : null
}

const indexes = new Map<string, Promise<Map<string, Item>>>()

function loadIndex(file: string): Promise<Map<string, Item>> {
    let index = indexes.get(file)
    if (!index) {
        index = fetchApiFile<Item[]>(file).then(
            (list) => new Map(list.map((item) => [item.id, normalize(item)]))
        )
        index.catch(() => indexes.delete(file))
        indexes.set(file, index)
    }
    return index
}

// Full items for a list of refs, so they can be shown as normal cards
export async function lookupItems(refs: ImageRef[]): Promise<Item[]> {
    return Promise.all(
        refs.map(async (ref) => {
            const page = pageOfId(ref.id)
            const index = page ? await loadIndex(page.file) : null
            return index?.get(ref.id) ?? (ref as Item)
        })
    )
}

interface Variant {
    wear: string
    market_hash_name: string | null
    image: string | null
}

interface ItemLookup {
    selected: ItemDetail
    raw: Item
}

export async function lookupItem(id: string): Promise<ItemLookup | null> {
    const page = pageOfId(id)
    if (!page) return null
    const index = await loadIndex(page.file)

    const match = id.match(/^(.*?)(?:_(\d+))?$/)!
    const item = index.get(match[1])
    if (!item) return null

    const variants = (item.variants as Variant[] | undefined) ?? []
    // Wears without an image were never seen on the market, they may not exist
    const wears: ImageRef[] = variants
        .map((variant, i) => ({
            id: `${item.id}_${i}`,
            name: variant.wear,
            image: variant.image ?? ""
        }))
        .filter((wear) => wear.image)
    const detail = toDetail(item, wears)

    if (match[2] == null) return { raw: item, selected: detail }

    const variant = variants[Number(match[2])]
    if (!variant) return null
    return {
        raw: { ...item, wear: { id: variant.wear, name: variant.wear } },
        selected: {
            ...detail,
            id,
            name: variant.market_hash_name ?? `${item.name} (${variant.wear})`,
            image: variant.image ?? item.image ?? "",
            market_hash_name: variant.market_hash_name ?? ""
        }
    }
}

const refs = (list: unknown): ImageRef[] =>
    Array.isArray(list)
        ? list.map((x) => normalize(x as Item) as unknown as ImageRef)
        : []

function toDetail(item: Item, variants: ImageRef[]): ItemDetail {
    return {
        id: item.id,
        name: item.name,
        description: (item.description ?? "").replace(/\n/g, "<br>"),
        collections: refs(item.collections),
        crates: refs(item.crates),
        keys: item.key ? refs([item.key]) : [],
        contains: refs(item.items ?? item.contains),
        wears: [],
        image: item.image ?? "",
        market_hash_name: item.market_hash_name ?? "",
        // Crates with a series are sold as "<name> Series #<n>", so search by name
        market_search:
            !item.market_hash_name &&
            (variants.length ||
                item.market_qualities?.length ||
                item.market_series?.length)
                ? item.name
                : "",
        variants,
        image_inventory: item.original?.image_inventory ?? ""
    }
}
