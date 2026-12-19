<template>
    <div class="w-full">
        <!-- Page heading: views can replace it (e.g. type tabs) -->
        <section class="px-4 pb-7 pt-14 sm:px-7">
            <div class="mb-2.5 text-mute">
                {{ label }}
            </div>
            <slot name="heading">
                <h1
                    class="text-[clamp(22px,2.3vw,32px)] font-normal leading-tight tracking-[-0.025em]"
                >
                    {{ heading }}
                </h1>
            </slot>
        </section>

        <!-- Toolbar -->
        <div
            class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pb-3.5 text-mute sm:px-7"
        >
            <div class="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                <span
                    v-if="loading"
                    class="inline-block h-3 w-20 animate-pulse rounded bg-card"
                />
                <span v-else>{{ itemsCount.toLocaleString("en-US") }}
                    {{ itemsCount === 1 ? "item" : "items" }}</span>

                <template
                    v-for="(values, prop) in visibleFiltersValues"
                    :key="prop"
                >
                    <button
                        v-for="value in values"
                        :key="`${prop}-${value}`"
                        type="button"
                        class="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs text-ink hover:bg-press"
                        @click="$emit('remove-filter', { prop, value })"
                    >
                        {{ filterLabel(String(prop), value) }}
                        <span class="text-mute">✕</span>
                    </button>
                </template>
            </div>

            <div class="flex items-center gap-5">
                <label
                    v-if="hasSearch"
                    class="flex items-center gap-2"
                >
                    <MagnifyingGlassIcon class="size-4" />
                    <input
                        v-model="localQuery"
                        type="text"
                        placeholder="Filter"
                        class="w-28 border-0 border-b border-transparent bg-transparent p-0 py-0.5 text-[13px] text-ink placeholder:text-mute focus:border-ink focus:ring-0 sm:w-40"
                    >
                </label>
                <button
                    v-if="hasFilters"
                    type="button"
                    class="hover:text-ink"
                    :class="{ 'text-ink': hasSelectedFilters }"
                    @click="$emit('open-filters')"
                >
                    Filters
                </button>
            </div>
        </div>

        <template v-if="layout === 'sets'">
            <div
                v-if="loading"
                class="grid grid-cols-2 gap-2 border-t border-line p-2 md:grid-cols-3 xl:grid-cols-4"
            >
                <ItemsSkeleton :number-items="8" />
            </div>
            <SetSection
                v-for="item in visibleItems"
                v-else
                :key="item.id"
                :set="item"
            />
        </template>
        <div
            v-else
            class="grid grid-cols-2 gap-2 p-2 md:grid-cols-3 xl:grid-cols-4"
        >
            <ItemsSkeleton
                v-if="loading"
                :number-items="12"
            />
            <ItemCard
                v-for="item in visibleItems"
                v-else
                :key="item.id"
                :item="item"
            />
        </div>

        <p
            v-if="!loading && !items.length"
            class="px-4 py-16 text-[15px] text-mute sm:px-7"
        >
            Nothing matches. Try another search or remove a filter.
        </p>

        <!-- Render more cards as the page scrolls -->
        <div
            ref="sentinel"
            class="h-px"
        />
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { useIntersectionObserver, watchDebounced } from "@vueuse/core"
import { MagnifyingGlassIcon } from "@heroicons/vue/20/solid"
import { Item, Filter, FilterValues } from "../types"
import ItemCard from "./ItemCard.vue"
import ItemsSkeleton from "./ItemsSkeleton.vue"
import SetSection from "./SetSection.vue"

const PAGE = 48

const props = withDefaults(
    defineProps<{
        items: Item[]
        itemsCount: number
        loading: boolean
        search: string
        label?: string
        heading?: string
        hasFilters?: boolean
        hasSelectedFilters?: boolean
        filters: Filter[]
        filtersValues: FilterValues
        hasSearch?: boolean
        layout?: "grid" | "sets"
    }>(),
    {
        label: "",
        heading: "",
        hasFilters: false,
        hasSelectedFilters: false,
        hasSearch: true,
        layout: "grid"
    }
)

const emit = defineEmits(["set-query", "open-filters", "remove-filter"])

// Search box: filter as you type
const localQuery = ref(props.search)
watch(
    () => props.search,
    (value) => (localQuery.value = value)
)
watchDebounced(
    localQuery,
    (value) => {
        if (value !== props.search) emit("set-query", value)
    },
    { debounce: 250 }
)

const visibleFiltersValues = computed(() => {
    const hidden = new Set(
        props.filters.filter((f) => f.hidden).map((f) => f.prop)
    )
    return Object.fromEntries(
        Object.entries(props.filtersValues).filter(
            ([prop]) => !hidden.has(prop)
        )
    )
})

function filterLabel(prop: string, value: string) {
    const filter = props.filters.find((f) => f.prop === prop)
    const option = filter?.options.find((o) => String(o.id) === value)
    return `${filter?.name ?? prop}: ${option?.name ?? value}`
}

// Progressive rendering: the DOM only grows as the user scrolls.
const visibleCount = ref(PAGE)
const visibleItems = computed(() => props.items.slice(0, visibleCount.value))
watch(
    () => props.items,
    () => (visibleCount.value = PAGE)
)
const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(
    sentinel,
    ([entry]) => {
        if (entry?.isIntersecting && visibleCount.value < props.items.length) {
            visibleCount.value += PAGE
        }
    },
    { rootMargin: "1200px" }
)
</script>
