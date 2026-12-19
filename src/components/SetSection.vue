<template>
    <section
        class="grid border-t border-line lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
        <div class="px-4 pb-3 pt-6 sm:px-7 lg:pb-6">
            <RouterLink
                :to="{ name: 'item', params: { id: set.id } }"
                class="text-[17px] decoration-1 underline-offset-[3px] hover:underline"
            >
                {{ set.name }}
            </RouterLink>
            <ul
                v-if="bonus.length"
                class="mt-3 max-w-[48ch] text-sm leading-[1.55]"
            >
                <li
                    v-for="(stat, index) of bonus"
                    :key="index"
                    :class="statColors[stat.type]"
                >
                    {{ stat.text }}
                </li>
            </ul>
        </div>
        <div class="grid grid-cols-2 content-start gap-2 p-2 md:grid-cols-3">
            <ItemCard
                v-for="item in items"
                :key="item.id"
                :item="item"
            />
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, shallowRef, watchEffect } from "vue"
import { RouterLink } from "vue-router"
import ItemCard from "./ItemCard.vue"
import { lookupItems } from "../services/ItemLookupService"
import type { Item, ImageRef } from "../types"

const props = defineProps<{
    set: Item
}>()

type Stat = { text: string; type: "positive" | "negative" | "neutral" }
const bonus = computed(() => (props.set.bonus as Stat[] | undefined) ?? [])
const statColors: Record<Stat["type"], string> = {
    positive: "text-sky-500",
    negative: "text-red-500",
    neutral: "text-body"
}

const refs = computed(() => (props.set.items as ImageRef[] | undefined) ?? [])

// Starts with the refs (name and image), then swaps in the full items
const items = shallowRef<Item[]>([])
watchEffect(() => {
    const list = refs.value
    items.value = list as Item[]
    lookupItems(list).then((full) => {
        if (refs.value === list) items.value = full
    })
})
</script>
