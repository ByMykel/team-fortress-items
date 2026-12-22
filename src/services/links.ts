export const quickLinks = [
    { name: "Latest", path: "/" },
    { name: "Weapons", path: "/weapons" },
    { name: "Cosmetics", path: "/cosmetics" },
    { name: "War paints", path: "/war-paints" },
    { name: "Crates", path: "/crates" }
]

export const sites = [
    {
        name: "Counter-Strike Items",
        game: "Counter-Strike 2",
        url: "https://bymykel.com/counter-strike-items/",
        icon: "https://bymykel.com/counter-strike-items/favicon.svg",
        current: false
    },
    {
        name: "Team Fortress Items",
        game: "Team Fortress 2",
        url: "https://bymykel.com/team-fortress-items/",
        icon: `${import.meta.env.BASE_URL}favicon.svg`,
        current: true
    },
    {
        name: "Dota Items",
        game: "Dota 2",
        url: "https://bymykel.com/dota-items/",
        icon: "https://bymykel.com/dota-items/favicon.svg",
        current: false
    }
]

export const currentSite = sites.find((site) => site.current) ?? sites[0]
