<template>
    <BaseItemListView
        v-if="page"
        :key="page.path"
        :query="serviceOf(page).query"
        :title="`${page.title} · Team Fortress items`"
        :label="page.classTabs || page.tabs ? page.title : undefined"
        :layout="page.layout"
    >
        <template
            v-if="page.classTabs"
            #heading="{ view }"
        >
            <ClassTabs
                :view="view"
                :service="serviceOf(page)"
                :sub="page.classTabs === 'classes' ? undefined : page.classTabs"
            />
        </template>
        <template
            v-else-if="page.tabs"
            #heading="{ view }"
        >
            <TypeTabs
                :view="view"
                :service="serviceOf(page)"
                :prop="page.tabs"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"
import BaseItemListView from "../components/BaseItemListView.vue"
import ClassTabs from "../components/ClassTabs.vue"
import TypeTabs from "../components/TypeTabs.vue"
import { PAGES, serviceOf } from "../services/pages"

const route = useRoute()
const page = computed(() => PAGES.find((p) => p.path === route.meta.page))
</script>
