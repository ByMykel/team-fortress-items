import type { Item, Ref } from "../types"

const asRefs = (list: unknown): Ref[] =>
    Array.isArray(list)
        ? list.map((value) =>
              typeof value === "string"
                  ? { id: value, name: value }
                  : (value as Ref)
          )
        : []

export function normalize(item: Item): Item {
    const out: Item = { ...item }
    if (item.grade) out.rarity = item.grade as Item["rarity"]
    if (item.collection) out.collections = [item.collection as never]
    if (item.classes) out.classes = asRefs(item.classes)
    if (item.equip_regions) out.equip_regions = asRefs(item.equip_regions)
    // Weapon slot per class, so "Engineer · primary" can be filtered on
    if (item.slots) {
        out.class_slots = Object.entries(
            item.slots as Record<string, string>
        ).map(([name, slot]) => ({
            id: `${name}:${slot}`,
            name: `${name} · ${slot}`
        }))
    }
    return out
}
