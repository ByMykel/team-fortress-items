<template>
    <div>
        <div
            :class="
                layout === 'page'
                    ? 'grid items-start gap-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]'
                    : ''
            "
        >
            <!-- Image -->
            <div
                class="relative grid aspect-[4/3] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center rounded-xl bg-card p-[8%]"
                :class="{ 'lg:sticky lg:top-[73px]': layout === 'page' }"
            >
                <div
                    v-if="!selected.image"
                    class="size-24 rounded-full"
                    :style="{ background: swatchColor(selected) }"
                />
                <template v-else>
                    <ImageSpinner v-if="imageLoading" />
                    <img
                        :key="selected.id"
                        class="object-contain"
                        :class="[
                            isSvg(selected.image) ? 'size-44' : 'size-full',
                            { 'opacity-0': imageLoading }
                        ]"
                        :src="selected.image"
                        :alt="selected.name"
                        @load="imageLoading = false"
                        @error="imageLoading = false"
                    >
                </template>
            </div>

            <!-- Info -->
            <div
                :class="
                    layout === 'page'
                        ? 'px-2 pb-6 pt-5 lg:px-7 lg:pt-2'
                        : 'px-1 pt-6'
                "
            >
                <h1
                    class="m-0 font-medium leading-[1.05] tracking-[-0.03em]"
                    :class="layout === 'page' ? 'text-4xl' : 'text-[30px]'"
                >
                    {{ selected.name }}
                </h1>
                <p
                    class="mt-2 flex flex-wrap items-center text-[15px] text-mute"
                >
                    <span
                        v-if="raw.color"
                        class="mr-2 inline-block size-3.5 rounded-full"
                        :style="{ background: String(raw.color) }"
                    />
                    <template v-if="raw.rarity">
                        <span
                            class="mr-[7px] inline-block size-[7px] rounded-full"
                            :style="{ background: raw.rarity.color }"
                        />
                        {{ raw.rarity.name }}
                    </template>
                    <template
                        v-if="
                            !isCollection &&
                                !selected.market_hash_name &&
                                !selected.market_search &&
                                !raw.market_qualities?.length
                        "
                    >
                        <span
                            v-if="raw.rarity"
                            class="mx-[5px] text-soft"
                        >·</span>Not marketable
                    </template>
                </p>

                <!-- eslint-disable vue/no-v-html -->
                <p
                    v-if="description"
                    class="mt-5 max-w-[48ch] text-sm leading-[1.55] text-body [&_i]:text-mute"
                    v-html="description"
                />
                <!--eslint-enable-->

                <p
                    v-if="raw.rare_note"
                    class="mt-4 text-sm text-mute"
                >
                    {{ raw.rare_note }}
                </p>

                <ul
                    v-if="stats.length"
                    class="mt-4 max-w-[48ch] text-sm leading-[1.55]"
                >
                    <li
                        v-for="(stat, index) of stats"
                        :key="`stat-${index}`"
                        class="whitespace-pre-line"
                        :class="statColors[stat.type]"
                    >
                        {{ stat.text }}
                    </li>
                </ul>

                <!-- Specs -->
                <div
                    v-if="specs.length"
                    class="mt-8 border-t border-line"
                >
                    <div
                        v-for="row of specs"
                        :key="row.label"
                        class="flex justify-between gap-4 border-b border-line py-2.5"
                    >
                        <span class="shrink-0 text-mute">{{ row.label }}</span>
                        <a
                            v-if="row.link"
                            :href="row.link"
                            target="_blank"
                            rel="noopener"
                            class="text-right underline decoration-line underline-offset-[3px] hover:decoration-ink"
                        >{{ row.value }}</a>
                        <span
                            v-else
                            class="text-right"
                        >{{ row.value }}</span>
                    </div>
                </div>

                <!-- Marketplaces -->
                <div
                    v-if="!isCollection"
                    class="mt-8"
                >
                    <h4 class="mb-2.5 text-[13px] font-normal text-mute">
                        View on
                    </h4>
                    <div class="flex flex-wrap gap-2">
                        <a
                            v-for="market in markets"
                            :key="market.name"
                            :href="market.url"
                            target="_blank"
                            rel="noopener"
                            class="flex h-10 flex-auto items-center gap-1.5 whitespace-nowrap rounded-full bg-card pl-2 pr-3 text-[13px] font-medium transition-colors hover:bg-press"
                        >
                            <img
                                v-if="market.icon"
                                :src="market.icon"
                                alt=""
                                class="size-5 shrink-0 object-contain"
                            >
                            <span
                                v-else
                                class="grid size-6 place-items-center rounded-full bg-press text-xs"
                            >{{ market.name[0] }}</span>
                            {{ market.name }}
                        </a>
                    </div>
                </div>

                <DebugPanel
                    :selected="selected"
                    :raw-item-data="raw"
                />

                <!-- Related (panel: inside the column, as rows) -->
                <div
                    v-if="layout === 'panel'"
                    class="mt-8 flex flex-col gap-8"
                >
                    <ItemDetailList
                        v-for="list in relatedLists"
                        :key="list.title"
                        v-bind="list"
                    />
                </div>
            </div>
        </div>

        <!-- Related (page: full width below, as a card grid) -->
        <div
            v-if="layout === 'page'"
            class="mt-10 flex flex-col gap-10"
        >
            <ItemDetailList
                v-for="list in relatedLists"
                :key="list.title"
                v-bind="list"
                variant="grid"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import ItemDetailList from "./ItemDetailList.vue"
import ImageSpinner from "./ImageSpinner.vue"
import DebugPanel from "./DebugPanel.vue"
import steamIcon from "../assets/markets/steam.png"
import backpackIcon from "../assets/markets/backpack-tf.png"
import skinportIcon from "../assets/markets/skinport.png"
import wikiIcon from "../assets/markets/tf2-wiki.png"
import type { Item, ItemDetail } from "../types"
import { isSvg } from "../utils/isSvg"

const swatchColor = (item: object) =>
    "color" in item && typeof item.color === "string" ? item.color : "#8884"

const props = withDefaults(
    defineProps<{
        selected: ItemDetail
        raw: Item
        layout?: "panel" | "page"
    }>(),
    { layout: "panel" }
)

const imageLoading = ref(true)
watch(
    () => props.selected.image,
    () => (imageLoading.value = true)
)

const raw = computed(() => props.raw)

const isCollection = computed(() =>
    /^(collection|set)-/.test(props.selected.id)
)

const markets = computed(() => {
    const exact = props.selected.market_hash_name
    const search = props.selected.market_search
    const steam = exact
        ? `https://steamcommunity.com/market/listings/440/${encodeURIComponent(exact)}?l=english`
        : search
          ? `https://steamcommunity.com/market/search?appid=440&q=${encodeURIComponent(search)}`
          : null
    return [
        ...(steam ? [{ name: "Steam", icon: steamIcon, url: steam }] : []),
        {
            name: "backpack.tf",
            icon: backpackIcon,
            // backpack.tf searches by item name, without quality or "The"
            url: `https://backpack.tf/classifieds?item=${encodeURIComponent(raw.value.name)}`
        },
        {
            name: "Skinport",
            icon: skinportIcon,
            url: `https://skinport.com/market/440?search=${encodeURIComponent(raw.value.name)}`
        },
        ...(raw.value.def_index != null
            ? [
                  {
                      name: "TF2 Wiki",
                      icon: wikiIcon,
                      url: `https://wiki.teamfortress.com/scripts/itemredirect.php?id=${raw.value.def_index}&lang=en_US`
                  }
              ]
            : [])
    ]
})

// Related items; the panel shows them as rows, the page as a card grid.
const relatedLists = computed(() => {
    const s = props.selected
    return [
        {
            title: "Wears",
            items: s.variants ?? [],
            selectedItemId: s.id
        },
        {
            title: isCollection.value ? "Collections" : "Collection",
            items: s.collections ?? []
        },
        { title: "Opened with", items: s.keys ?? [] },
        {
            title: isCollection.value ? "Case" : "Opens",
            items: s.crates ?? [],
            limit: 8
        },
        {
            title: isCollection.value ? "Items" : "Contains",
            items: s.contains ?? [],
            limit: 12,
            showAllUpTo: 40
        }
    ]
})

const description = computed(() => (props.selected.description ?? "").trim())

type Stat = { text: string; type: "positive" | "negative" | "neutral" }
const stats = computed(
    () => ((raw.value.stats ?? raw.value.bonus) as Stat[] | undefined) ?? []
)
const statColors: Record<Stat["type"], string> = {
    positive: "text-sky-500",
    negative: "text-red-500",
    neutral: "text-body"
}

const SLOT_NAMES: Record<string, string> = { pda: "PDA", pda2: "PDA 2" }
const slotName = (slot: string) =>
    SLOT_NAMES[slot] ?? slot.charAt(0).toUpperCase() + slot.slice(1)

const joinNames = (value: unknown) =>
    Array.isArray(value)
        ? value.map((v) => (typeof v === "object" ? v.name : v)).join(", ")
        : ""

// Specifications built from the raw item data.
const specs = computed(() => {
    const r = raw.value
    const rows: { label: string; value: string; link?: string | null }[] = []
    const add = (label: string, value: unknown) => {
        if (value != null && value !== "")
            rows.push({ label, value: String(value) })
    }

    if (r.item_type !== r.name) add("Type", r.item_type)
    add("Wear", r.wear?.name)
    const classes = r.classes as unknown[] | undefined
    if (classes?.length)
        add(
            "Classes",
            classes.length === 9 ? "All classes" : joinNames(classes)
        )
    const slots = Object.entries(
        (r.slots as Record<string, string> | undefined) ?? {}
    )
    if (new Set(slots.map(([, slot]) => slot)).size > 1)
        add(
            "Slot",
            slots
                .map(([name, slot]) => `${slotName(slot)} (${name})`)
                .join(", ")
        )
    else if (r.slot) add("Slot", slotName(String(r.slot)))
    add("Equip regions", joinNames(r.equip_regions))
    if (typeof r.stock === "boolean") add("Stock", r.stock ? "Yes" : "No")
    if (typeof r.paintable === "boolean")
        add(
            r.id.startsWith("weapon-") ? "Takes war paints" : "Paintable",
            r.paintable ? "Yes" : "No"
        )
    const weapon = r.weapon as { name?: string } | null | undefined
    add("Weapon", weapon?.name)
    const warPaint = r.war_paint as { name?: string } | undefined
    add("War paint", warPaint?.name)
    const target = r.target as { name?: string } | null | undefined
    add("For", target?.name)
    if (typeof r.tier === "number")
        add("Tier", ["", "Killstreak", "Specialized", "Professional"][r.tier])
    const festivized = r.festivized as
        { market_hash_name?: string } | null | undefined
    if (festivized !== undefined) add("Festivizable", festivized ? "Yes" : "No")
    add(
        "On the market as",
        ((r.market_qualities as string[] | undefined) ?? []).join(", ")
    )
    add("Styles", joinNames(r.styles))
    add("Holiday", r.holiday_restriction)
    add("Series", r.series)
    add("Paint color", r.color)
    add("Paint color (BLU)", r.color_blu)
    add("Tool", r.tool_type)
    add("Paint kit", r.paint_kit)
    add("First sold", r.first_sale_date)
    add("Def index", r.def_index)

    return rows
})
</script>
