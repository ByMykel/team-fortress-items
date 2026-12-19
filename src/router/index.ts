import { createRouter, createWebHashHistory } from "vue-router"
import { PAGES } from "../services/pages"

const CHUNK_ERROR_KEY = "chunk_reload"

const router = createRouter({
    history: createWebHashHistory("/team-fortress-items/"),
    scrollBehavior(to, from, saved) {
        // Opening/closing the item panel must not move the list underneath.
        if (to.name === "item" || from.name === "item") return false
        return saved ?? { top: 0 }
    },
    routes: [
        {
            // Items added by the latest game updates
            path: "/",
            name: "home",
            component: () => import("../views/UpdatesView.vue")
        },
        {
            // Any earlier update in the register
            path: "/updates/:manifest",
            name: "update",
            component: () => import("../views/UpdatesView.vue")
        },
        {
            path: "/search",
            name: "search",
            component: () => import("../views/HomeView.vue")
        },
        {
            // Shareable item page. Opened from a list it renders as a side
            // panel over that list instead (see App.vue).
            path: "/item/:id",
            name: "item",
            component: () => import("../views/ItemView.vue")
        },
        ...PAGES.map((page) => ({
            path: `/${page.path}`,
            name: page.path,
            meta: { page: page.path },
            component: () => import("../views/CategoryView.vue")
        }))
    ]
})

router.onError((error) => {
    const isChunkError =
        error.message.includes("Failed to fetch dynamically imported module") ||
        error.message.includes("Importing a module script failed") ||
        error.message.includes("error loading dynamically imported module")

    if (isChunkError) {
        const alreadyReloaded = sessionStorage.getItem(CHUNK_ERROR_KEY)
        if (!alreadyReloaded) {
            sessionStorage.setItem(CHUNK_ERROR_KEY, "1")
            window.location.reload()
        }
    }
})

router.afterEach(() => {
    sessionStorage.removeItem(CHUNK_ERROR_KEY)
})

export default router
