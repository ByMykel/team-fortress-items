<template>
    <div>
        <ItemsList
            :items="view.items.value"
            :items-count="view.itemsCount.value"
            :loading="view.loading.value"
            :search="view.search.value"
            :label="label"
            :heading="heading"
            :has-filters="view.hasFilters.value"
            :has-selected-filters="view.hasSelectedFilters.value"
            :filters="view.filters.value"
            :filters-values="view.filtersValues.value"
            :has-search="hasSearch"
            :layout="layout"
            @set-query="view.setSearch($event)"
            @open-filters="view.openFilters()"
            @remove-filter="view.removeFilter"
        >
            <template
                v-if="$slots.heading"
                #heading
            >
                <slot
                    name="heading"
                    :view="view"
                />
            </template>
        </ItemsList>
        <FiltersPanel
            :open="view.showFilters.value"
            :filters="view.filters.value"
            :filters-values="view.filtersValues.value"
            @set-filters="view.setFilters"
            @remove-filters="view.removeFilters"
            @close="view.closeFilters()"
        />
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import ItemsList from "./ItemsList.vue"
import FiltersPanel from "./FiltersPanel.vue"
import { useItemListView } from "../composables/useItemListView"
import type { Filter, QueryFunction } from "../types"

interface Props {
    query: QueryFunction
    title: string
    label?: string
    filterTransform?: (filters: Filter[]) => Filter[]
    hasSearch?: boolean
    layout?: "grid" | "sets"
}

const props = withDefaults(defineProps<Props>(), {
    label: "",
    filterTransform: undefined,
    hasSearch: true,
    layout: "grid"
})

// "Weapons · Team Fortress items" → "Weapons"
const heading = computed(() => props.title.split(" · ")[0])

const view = useItemListView({
    query: props.query,
    title: props.title,
    filterTransform: props.filterTransform
})
</script>
