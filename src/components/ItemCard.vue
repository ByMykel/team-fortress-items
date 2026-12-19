<template>
    <RouterLink
        :to="{ name: 'item', params: { id: item.id } }"
        class="group relative flex flex-col overflow-hidden rounded-xl bg-card px-4 pt-4 aspect-[1/1.02] transition-colors duration-200 hover:bg-card-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ink"
    >
        <h3 class="truncate text-[13px] font-medium">
            {{ item.name }}
        </h3>
        <p class="mt-0.5 truncate text-xs text-mute">
            <template
                v-for="(part, index) in subParts"
                :key="index"
            >
                <span
                    v-if="index > 0"
                    class="mx-[5px] text-soft"
                >·</span>{{ part }}
            </template>
        </p>

        <div
            class="relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center px-[10%] pb-[14%] pt-[8%]"
        >
            <div
                v-if="!item.image"
                class="size-16 rounded-full"
                :style="{ background: swatchColor(item) }"
            />
            <template v-else>
                <ImageSpinner v-if="isLoading" />
                <img
                    class="object-contain transition-opacity duration-300"
                    :class="[
                        isSvg(item.image) ? 'size-44' : 'size-full',
                        { 'opacity-0': isLoading }
                    ]"
                    :src="item.image"
                    :alt="item.name"
                    loading="lazy"
                    @load="isLoading = false"
                    @error="isLoading = false"
                >
            </template>
        </div>

        <span
            v-if="tag"
            class="absolute bottom-3 right-3.5 text-xs text-mute transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
        >
            {{ tag }}
        </span>
        <div
            class="absolute bottom-3 left-4 right-4 flex justify-between text-xs text-mute opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
            <span>{{ footer }}</span>
            <span class="flex items-center gap-1 text-ink">View<ArrowRightIcon class="size-3.5" /></span>
        </div>
    </RouterLink>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { RouterLink } from "vue-router"
import { ArrowRightIcon } from "@heroicons/vue/20/solid"
import { useDebug } from "../composables/useDebug"
import ImageSpinner from "./ImageSpinner.vue"
import { Item } from "../types"
import { isSvg } from "../utils/isSvg"

const swatchColor = (item: object) =>
    "color" in item && typeof item.color === "string" ? item.color : "#8884"

const props = defineProps<{
    item: Item
}>()

const { isDebugMode } = useDebug()

const isLoading = ref(true)

const subParts = computed(() => {
    const item = props.item
    const parts: string[] = []
    if (item.rarity?.name) parts.push(item.rarity.name)
    const collection = item.collections?.[0]?.name
    if (collection) parts.push(collection.replace(/^The /, ""))
    else if (typeof item.item_type === "string" && item.item_type !== item.name)
        parts.push(item.item_type)
    return parts
})

const tag = computed(() => {
    const item = props.item
    // Debug: image comes from the GitHub fallback, not Valve's CDN
    if (isDebugMode.value && item.image?.includes("githubusercontent"))
        return "GitHub image"
    if (item.stock === true) return "Stock"
    return ""
})

const footer = computed(() => {
    const classes = (props.item.classes as { name: string }[] | undefined) ?? []
    if (classes.length === 9) return "All classes"
    if (classes.length > 2) return `${classes.length} classes`
    return classes.map((c) => c.name).join(", ")
})
</script>
