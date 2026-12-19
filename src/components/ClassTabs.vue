<template>
    <div
        class="flex flex-wrap gap-x-[18px] gap-y-0.5 text-[clamp(22px,2.3vw,32px)] leading-[1.25] tracking-[-0.025em]"
    >
        <button
            v-for="tab in classTabs"
            :key="tab.id"
            type="button"
            class="transition-colors"
            :class="
                tab.id === activeClass ? 'text-ink' : 'text-soft hover:text-dim'
            "
            @click="selectClass(tab.id)"
        >
            {{ tab.name
            }}<sup
                class="relative -top-[0.2em] ml-[3px] align-super text-[11px] tracking-normal text-mute"
            >{{ tab.count }}</sup>
        </button>
    </div>

    <div
        v-if="subProp && activeClass"
        class="mt-[18px] flex flex-wrap gap-x-4 gap-y-1 text-[15px] tracking-[-0.01em]"
    >
        <button
            type="button"
            :class="!activeSub ? 'text-ink' : 'text-soft hover:text-dim'"
            @click="view.replaceFilters({ [subProp]: [] })"
        >
            All
        </button>
        <button
            v-for="tab in subTabs"
            :key="tab.id"
            type="button"
            :class="
                tab.id === activeSub ? 'text-ink' : 'text-soft hover:text-dim'
            "
            @click="view.replaceFilters({ [subProp]: [tab.id] })"
        >
            {{ tab.name
            }}<sup
                class="relative -top-[0.2em] ml-[3px] align-super text-[10px] text-mute"
            >{{ tab.count }}</sup>
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import type { ItemListView } from "../composables/useItemListView"
import type { Category } from "../services/category"
import type { Item, Ref } from "../types"

const props = defineProps<{
    view: Pick<ItemListView, "filtersValues" | "replaceFilters">
    service: Category
    // Second row once a class is picked: its slots (weapons) or its weapons (skins)
    sub?: "slots" | "weapons"
}>()

const CLASSES = [
    "Scout",
    "Soldier",
    "Pyro",
    "Demoman",
    "Heavy",
    "Engineer",
    "Medic",
    "Sniper",
    "Spy"
]
const SLOTS: Record<string, string> = {
    primary: "Primary",
    secondary: "Secondary",
    melee: "Melee",
    pda: "PDA",
    pda2: "PDA 2",
    building: "Building"
}

const catalog = ref<Item[]>([])
props.service.catalog().then((items) => (catalog.value = items))

type Tab = { id: string; name: string; count: number }

const subProp = computed(() => {
    if (props.sub === "slots") return "class_slots"
    if (props.sub === "weapons") return "weapon"
    return ""
})

const usedBy = (item: Item, name: string) =>
    ((item.classes as Ref[] | undefined) ?? []).some((ref) => ref.id === name)

const classTabs = computed<Tab[]>(() => [
    { id: "", name: "All", count: catalog.value.length },
    ...CLASSES.map((name) => ({
        id: name,
        name,
        count: catalog.value.filter((item) => usedBy(item, name)).length
    }))
])

function slotTabs(className: string): Tab[] {
    const counts = new Map<string, number>()
    for (const item of catalog.value) {
        const slot = ((item.slots as Record<string, string> | undefined) ?? {})[
            className
        ]
        if (slot) counts.set(slot, (counts.get(slot) ?? 0) + 1)
    }
    return Object.keys(SLOTS)
        .filter((slot) => counts.has(slot))
        .map((slot) => ({
            id: `${className}:${slot}`,
            name: SLOTS[slot],
            count: counts.get(slot)!
        }))
}

function weaponTabs(className: string): Tab[] {
    const tabs = new Map<string, Tab>()
    for (const item of catalog.value) {
        const weapon = item.weapon
        if (!weapon || !usedBy(item, className)) continue
        const tab = tabs.get(weapon.id) ?? {
            id: weapon.id,
            name: weapon.name,
            count: 0
        }
        tab.count++
        tabs.set(weapon.id, tab)
    }
    return [...tabs.values()].sort((a, b) => a.name.localeCompare(b.name))
}

const subTabs = computed(() =>
    props.sub === "slots"
        ? slotTabs(activeClass.value)
        : weaponTabs(activeClass.value)
)

const single = (prop: string) => {
    const values = props.view.filtersValues.value[prop] ?? []
    return values.length === 1 ? values[0] : ""
}
const activeClass = computed(() => single("classes"))
const activeSub = computed(() => (subProp.value ? single(subProp.value) : ""))

function selectClass(id: string) {
    const filters: Record<string, string[]> = { classes: id ? [id] : [] }
    if (subProp.value) filters[subProp.value] = []
    props.view.replaceFilters(filters)
}
</script>
