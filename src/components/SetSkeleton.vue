<template>
    <section
        v-for="index in numberSets"
        :key="`set-skeleton-${index}`"
        class="grid border-t border-line lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
        <div class="animate-pulse px-4 pb-3 pt-6 sm:px-7 lg:pb-6">
            <div class="h-[18px] w-40 rounded-sm bg-card" />
            <div class="mt-4 h-3.5 w-56 max-w-full rounded-sm bg-card" />
            <div class="mt-2 h-3.5 w-44 max-w-full rounded-sm bg-card" />
        </div>
        <div class="grid grid-cols-2 content-start gap-2 p-2 md:grid-cols-3">
            <ItemsSkeleton :number-items="3" />
        </div>
    </section>
</template>

<script setup lang="ts">
import ItemsSkeleton from "./ItemsSkeleton.vue"

withDefaults(
    defineProps<{
        numberSets?: number
    }>(),
    {
        numberSets: 3
    }
)
</script>
