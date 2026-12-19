import {
    defineCategory,
    yesNo,
    type Category,
    type FilterSpec
} from "./category"
import { normalize } from "./tf"

export interface Page {
    path: string
    file: string
    prefix: string | string[]
    title: string
    description: string
    group: "Weapons" | "Cosmetics" | "Containers" | "Other"
    filters: FilterSpec[]
    tabs?: string
    // Class tabs as the heading, with a second row of slots or weapons
    classTabs?: "classes" | "slots" | "weapons"
    layout?: "grid" | "sets"
}

const classes: FilterSpec = {
    prop: "classes",
    name: "Class",
    from: "fromNestedProperty"
}
const grade: FilterSpec = {
    prop: "rarity",
    name: "Grade",
    from: "fromNestedSingleProperty"
}
const collection: FilterSpec = {
    prop: "collections",
    name: "Collection",
    from: "fromNestedProperty"
}
const itemType: FilterSpec = {
    prop: "item_type",
    name: "Type",
    from: "fromProperty"
}

export const PAGES: Page[] = [
    {
        path: "weapons",
        file: "weapons",
        prefix: "weapon-",
        title: "Weapons",
        description: "Stock and unlockable weapons for every class",
        group: "Weapons",
        classTabs: "slots",
        filters: [
            classes,
            { prop: "slot", name: "Slot", from: "fromProperty" },
            itemType,
            yesNo("stock", "Stock"),
            yesNo("paintable", "Takes war paints"),
            {
                prop: "class_slots",
                name: "Slot",
                from: "fromNestedProperty",
                hidden: true
            }
        ]
    },
    {
        path: "decorated-weapons",
        file: "decorated_weapons",
        prefix: "decorated-weapon-",
        title: "Decorated weapons",
        description: "Gun Mettle and Tough Break skins",
        group: "Weapons",
        classTabs: "weapons",
        filters: [
            {
                prop: "weapon",
                name: "Weapon",
                from: "fromNestedSingleProperty"
            },
            classes,
            { prop: "slot", name: "Slot", from: "fromProperty" },
            grade,
            collection
        ]
    },
    {
        path: "painted-weapons",
        file: "painted_weapons",
        prefix: "painted-weapon-",
        title: "Painted weapons",
        description: "War paints applied to a weapon",
        group: "Weapons",
        classTabs: "weapons",
        filters: [
            {
                prop: "weapon",
                name: "Weapon",
                from: "fromNestedSingleProperty"
            },
            {
                prop: "war_paint",
                name: "War paint",
                from: "fromNestedSingleProperty"
            },
            classes,
            { prop: "slot", name: "Slot", from: "fromProperty" },
            grade,
            collection
        ]
    },
    {
        path: "war-paints",
        file: "war_paints",
        prefix: "war-paint-",
        title: "War paints",
        description: "Paints for any paintable weapon",
        group: "Weapons",
        filters: [grade, collection]
    },
    {
        path: "australium-weapons",
        file: "australium_weapons",
        prefix: "australium-",
        title: "Australium weapons",
        description: "Gold versions of some weapons",
        group: "Weapons",
        classTabs: "classes",
        filters: [classes, { prop: "slot", name: "Slot", from: "fromProperty" }]
    },
    {
        path: "cosmetics",
        file: "cosmetics",
        prefix: "cosmetic-",
        title: "Cosmetics",
        description: "Hats and misc items",
        group: "Cosmetics",
        classTabs: "classes",
        filters: [
            classes,
            {
                prop: "equip_regions",
                name: "Equip region",
                from: "fromNestedProperty"
            },
            itemType,
            grade,
            collection,
            {
                prop: "holiday_restriction",
                name: "Holiday",
                from: "fromProperty"
            },
            yesNo("paintable", "Paintable")
        ]
    },
    {
        path: "taunts",
        file: "taunts",
        prefix: "taunt-",
        title: "Taunts",
        description: "Single class and all class taunts",
        group: "Cosmetics",
        classTabs: "classes",
        filters: [classes, itemType]
    },
    {
        path: "medals",
        file: "medals",
        prefix: "medal-",
        title: "Medals",
        description: "Tournament medals and badges",
        group: "Cosmetics",
        filters: [itemType]
    },
    {
        path: "crates",
        file: "crates",
        prefix: "crate-",
        title: "Crates & cases",
        description: "Supply crates, cosmetic and war paint cases",
        group: "Containers",
        filters: [
            itemType,
            { prop: "key", name: "Key", from: "fromNestedSingleProperty" }
        ]
    },
    {
        path: "keys",
        file: "keys",
        prefix: "key-",
        title: "Keys",
        description: "What opens what",
        group: "Containers",
        filters: []
    },
    {
        path: "collections",
        file: "collections",
        prefix: "collection-",
        title: "Collections",
        description: "Case and contract collections",
        group: "Containers",
        filters: []
    },
    {
        path: "item-sets",
        file: "item_sets",
        prefix: "set-",
        title: "Item sets",
        description: "Weapons and cosmetics that go together",
        group: "Containers",
        layout: "sets",
        filters: []
    },
    {
        path: "paints",
        file: "paints",
        prefix: "paint-",
        title: "Paints",
        description: "Paint cans for cosmetics",
        group: "Other",
        filters: []
    },
    {
        path: "strange-parts",
        file: "strange_parts",
        prefix: "strange-part-",
        title: "Strange parts",
        description: "Parts and filters for Strange items",
        group: "Other",
        tabs: "type",
        filters: []
    },
    {
        path: "tools",
        file: "tools",
        prefix: "tool-",
        title: "Tools",
        description: "Name tags, Strangifiers and more",
        group: "Other",
        filters: [
            itemType,
            { prop: "tool_type", name: "Tool type", from: "fromProperty" }
        ]
    },
    {
        path: "killstreak-kits",
        file: "killstreak_kits",
        prefix: ["killstreak-kit-", "killstreak-fabricator-"],
        title: "Killstreak kits",
        description: "Kits and fabricators for each weapon",
        group: "Other",
        tabs: "type",
        filters: [
            { prop: "tier", name: "Tier", from: "fromProperty" },
            { prop: "target", name: "Weapon", from: "fromNestedSingleProperty" }
        ]
    },
    {
        path: "crafting",
        file: "crafting",
        prefix: "crafting-",
        title: "Crafting",
        description: "Metal and tokens",
        group: "Other",
        filters: [itemType]
    }
]

const services = new Map<string, Category>()

export function serviceOf(page: Page): Category {
    let service = services.get(page.path)
    if (!service) {
        service = defineCategory({
            file: page.file,
            filters: page.filters,
            transform: (items) => items.map(normalize)
        })
        services.set(page.path, service)
    }
    return service
}

// Longest prefix first, "decorated-weapon-" before "weapon-"
const prefixes = PAGES.flatMap((page) =>
    [page.prefix].flat().map((prefix) => ({ prefix, page }))
).sort((a, b) => b.prefix.length - a.prefix.length)

export const pageOfId = (id: string): Page | undefined =>
    prefixes.find(({ prefix }) => id.startsWith(prefix))?.page
