<template>
    <div>
        <nav class="flex flex-wrap gap-2 px-4 py-[22px] text-mute sm:px-7">
            <RouterLink
                :to="section.path"
                class="hover:text-ink"
            >
                {{ section.name }}
            </RouterLink>
            <template v-if="store.selected">
                <span>/</span>
                <span class="text-ink">{{ store.selected.name }}</span>
            </template>
        </nav>

        <div class="p-2">
            <ItemDetailContent
                v-if="store.selected"
                :selected="store.selected"
                :raw="store.raw"
                layout="page"
            />
            <div
                v-else-if="store.loading"
                class="grid gap-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]"
            >
                <div class="aspect-[4/3] animate-pulse rounded-xl bg-card" />
            </div>
            <p
                v-else
                class="px-5 py-16 text-[15px] text-mute"
            >
                Item not found.
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue"
import { RouterLink, useRoute } from "vue-router"
import ItemDetailContent from "../components/ItemDetailContent.vue"
import { useItemDetailStore } from "../stores/ItemDetail"
import { useTitle } from "../composables/useTitle"
import { pageOfId } from "../services/pages"

const store = useItemDetailStore()
const route = useRoute()

// Full page only (the panel never renders this view): moving to another
// item starts at the top like a new page.
watch(
    () => route.params.id,
    (id, previous) => {
        if (previous && id !== previous) window.scrollTo({ top: 0 })
    }
)

const section = computed(() => {
    const page = pageOfId(store.selected?.id ?? "")
    return page
        ? { name: page.title, path: `/${page.path}` }
        : { name: "Search", path: "/search" }
})

useTitle(
    computed(() =>
        store.selected
            ? `${store.selected.name} · Team Fortress items`
            : "Team Fortress items"
    )
)
</script>
