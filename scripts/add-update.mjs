// Builds the "latest updates" register the home page reads:
//   public/updates/index.json        every update: date, patch notes, counts
//   public/updates/<id>.json         the items one update added
//
// Like counter-strike-items, updates come from the history of a local clone of
// team-fortress-api: each game update is one or more commits mentioning
// "manifest <id>", and the new items are the ones missing before the first of them.
//
// That history doesn't exist yet, so --seed starts the register from the game
// files instead: weapons, cosmetics and taunts have the date they went on sale,
// and the newest dates become the first updates.
//
// npm run add-update                      new updates, and the newest one again
// npm run add-update -- --all             rebuild from the whole history
// npm run add-update -- --manifest <id>   (re)build one update
// npm run add-update -- --seed [count]    first updates from sale dates (default 2)
// npm run add-update -- --repo <path>     team-fortress-api clone (default ../team-fortress-api)
import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"

const OUT_DIR = new URL("../public/updates/", import.meta.url)
// Shared prefix of market images; the app adds it back (keeps files small)
const STEAM_IMAGE = "https://community.akamai.steamstatic.com/economy/image/"

// API file → label shown on the page, in display order
const FILES = {
    crates: "Crates & cases",
    weapons: "Weapons",
    cosmetics: "Cosmetics",
    taunts: "Taunts",
    war_paints: "War paints",
    decorated_weapons: "Decorated weapons",
    australium_weapons: "Australium weapons",
    collections: "Collections",
    item_sets: "Item sets",
    keys: "Keys",
    paints: "Paints",
    tools: "Tools",
    strange_parts: "Strange parts",
    medals: "Medals"
}
// Only these have a sale date in the game files
const DATED = ["weapons", "cosmetics", "taunts"]

const args = process.argv.slice(2)
const arg = (name) => {
    const i = args.indexOf(`--${name}`)
    return i >= 0 ? args[i + 1] : undefined
}
const repo = path.resolve(
    arg("repo") ?? process.env.TF_API_DIR ?? "../team-fortress-api"
)

const git = (...gitArgs) =>
    execFileSync("git", ["-C", repo, ...gitArgs], {
        encoding: "utf8",
        maxBuffer: 1024 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"]
    })

const apiPath = (file) => `public/api/en/${file}.json`

const parse = (text) => {
    const data = JSON.parse(text)
    return Array.isArray(data) ? data : Object.values(data)
}

function readAt(ref, file) {
    try {
        return parse(git("show", `${ref}:${apiPath(file)}`))
    } catch {
        return []
    }
}

function readLocal(file) {
    const local = path.join(repo, apiPath(file))
    return fs.existsSync(local) ? parse(fs.readFileSync(local, "utf8")) : []
}

const card = (item) => ({
    id: item.id,
    name: item.name,
    image: (item.image ?? "").replace(STEAM_IMAGE, ""),
    ...(item.grade
        ? { rarity: { name: item.grade.name, color: item.grade.color } }
        : {})
})

// Steam announcements, newest first, back to `since`
async function steamNews(since) {
    const items = []
    let end = Math.floor(Date.now() / 1000)
    for (let i = 0; i < 30; i++) {
        const url = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=440&count=100&maxlength=1&feeds=steam_community_announcements&enddate=${end}`
        const res = await fetch(url)
        if (!res.ok) break
        const page = (await res.json()).appnews?.newsitems ?? []
        if (!page.length) break
        items.push(...page)
        end = page[page.length - 1].date - 1
        if (end < since) break
    }
    return items
}

function patchNotes(news, date) {
    const at = new Date(date).getTime() / 1000
    // TF2 also posts contests and community news, only update posts are patch notes
    const near = news
        .filter((n) => /update/i.test(n.title))
        .filter((n) => n.date <= at + 86400 && n.date >= at - 7 * 86400)
        .sort((a, b) => Math.abs(a.date - at) - Math.abs(b.date - at))[0]
    return near ? { title: near.title, url: near.url } : null
}

// Updates from sale dates: [{ id, date, groups }]
//
// Only store items have a sale date, so the dates only mark when an update
// happened. Def indexes go up with each update: one update's items run from
// its first dated item to the next update's first dated item. Crates are
// numbered apart; they join the update their contents are in, and the crates
// numbered after them (the war paint case) up to the next update's case.
function seedUpdates(count) {
    const files = Object.fromEntries(
        Object.keys(FILES).map((file) => [file, readLocal(file)])
    )
    const firstByDate = new Map()
    for (const file of DATED) {
        for (const item of files[file]) {
            const date = item.first_sale_date
            if (!date) continue
            const def = Number(item.def_index)
            firstByDate.set(date, Math.min(firstByDate.get(date) ?? def, def))
        }
    }
    const dates = [...firstByDate.keys()].sort().reverse().slice(0, count)

    const updates = dates.map((date, i) => {
        const from = firstByDate.get(date)
        const to = i === 0 ? Infinity : firstByDate.get(dates[i - 1])
        const items = {}
        for (const file of DATED)
            items[file] = files[file].filter((item) => {
                const def = Number(item.def_index)
                return def >= from && def < to
            })
        const ids = new Set(
            DATED.flatMap((file) => items[file].map((item) => item.id))
        )
        const caseDef = Math.min(
            ...files.crates
                .filter((crate) =>
                    crate.contains?.some((entry) => ids.has(entry.id))
                )
                .map((crate) => Number(crate.def_index))
        )
        return { date, items, caseDef }
    })

    return updates.map(({ date, items, caseDef }, i) => {
        const nextCase = i === 0 ? caseDef + 1 : updates[i - 1].caseDef
        items.crates = files.crates.filter((crate) => {
            const def = Number(crate.def_index)
            return def >= caseDef && def < nextCase
        })
        const inCrates = new Set(
            items.crates.flatMap((crate) =>
                (crate.contains ?? []).map((entry) => entry.id)
            )
        )
        items.war_paints = files.war_paints.filter((paint) =>
            inCrates.has(paint.id)
        )
        const collections = new Set(
            items.crates.map((crate) => crate.collection?.id)
        )
        items.collections = files.collections.filter((collection) =>
            collections.has(collection.id)
        )
        return {
            id: date,
            date,
            groups: Object.entries(FILES)
                .filter(([file]) => items[file]?.length)
                .map(([file, label]) => ({
                    type: file,
                    label,
                    items: items[file].map(card)
                }))
        }
    })
}

// Data commits grouped by manifest id, oldest first
function manifests(ref) {
    let log
    try {
        log = git(
            "log",
            "--first-parent",
            "--format=%H%x09%P%x09%cI%x09%s",
            ref
        )
    } catch {
        return []
    }
    const groups = new Map()
    for (const line of log.trim().split("\n").reverse()) {
        const [sha, parents, date, subject] = line.split("\t")
        const id = subject?.match(/manifest (\d+)/)?.[1]
        if (!id) continue
        if (!groups.has(id))
            groups.set(id, {
                id,
                first: { sha, parent: parents.split(" ")[0], date },
                last: null
            })
        groups.get(id).last = { sha, date }
    }
    return [...groups.values()]
}

// Updates from git history: [{ id, date, groups }]
function historyUpdates(ref, index) {
    const all = manifests(ref)
    let todo
    if (arg("manifest")) {
        todo = all.filter((m) => m.id === arg("manifest"))
        if (!todo.length)
            throw new Error(`Manifest ${arg("manifest")} not found`)
    } else if (args.includes("--all")) {
        todo = all
    } else {
        const newest = index[0]?.date ?? ""
        // >= because an update can get more commits after it was registered
        todo = all.filter((m) => m.first.date.slice(0, 10) >= newest)
    }

    // Items as they are in the API today (current names and image URLs)
    const today = {}
    const current = (file) =>
        (today[file] ??= new Map(
            readAt(ref, file).map((item) => [item.id, item])
        ))

    return todo.map((update) => {
        const from = update.first.parent
        const to = update.last.sha
        const changed = new Set(
            git("diff", "--name-only", from, to, "--", "public/api/en/")
                .trim()
                .split("\n")
        )
        const groups = []
        for (const [file, label] of Object.entries(FILES)) {
            if (!changed.has(apiPath(file))) continue
            const before = readAt(from, file)
            if (!before.length) continue // file didn't exist yet: everything would look new
            const knownIds = new Set(before.map((item) => item.id))
            const knownNames = new Set(before.map((item) => item.name))
            const items = readAt(to, file)
                .filter(
                    (item) =>
                        !knownIds.has(item.id) && !knownNames.has(item.name)
                )
                .map((item) => card(current(file).get(item.id) ?? item))
            if (items.length) groups.push({ type: file, label, items })
        }
        return { id: update.id, date: update.first.date.slice(0, 10), groups }
    })
}

// ---------------------------------------------------------------------------

console.log(`Reading ${repo}`)

fs.mkdirSync(OUT_DIR, { recursive: true })
const indexFile = new URL("index.json", OUT_DIR)
let index = fs.existsSync(indexFile)
    ? JSON.parse(fs.readFileSync(indexFile, "utf8"))
    : []

let updates
if (args.includes("--seed")) {
    updates = seedUpdates(Number(arg("seed")) || 2)
} else {
    let ref = "HEAD"
    try {
        git("fetch", "--quiet", "origin")
        ref = "origin/main"
    } catch {
        console.log("No remote to fetch, reading the local branch")
    }
    if (args.includes("--all")) index = []
    updates = historyUpdates(ref, index)
}
console.log(`${updates.length} update(s) to check`)

const news = updates.length
    ? await steamNews(
          new Date(updates.at(-1).date).getTime() / 1000 - 8 * 86400
      )
    : []

for (const update of updates) {
    const previous = index.find((u) => u.manifest === update.id)
    index = index.filter((u) => u.manifest !== update.id)
    if (!update.groups.length) continue

    const notes = patchNotes(news, update.date) ?? previous?.notes ?? null
    fs.writeFileSync(
        new URL(`${update.id}.json`, OUT_DIR),
        JSON.stringify({
            manifest: update.id,
            date: update.date,
            notes,
            groups: update.groups
        })
    )
    index.push({
        manifest: update.id,
        date: update.date,
        notes,
        counts: update.groups.map((g) => ({
            type: g.type,
            label: g.label,
            count: g.items.length
        }))
    })
    console.log(
        `  ${update.date} ${update.id}: ${update.groups.map((g) => `${g.items.length} ${g.label.toLowerCase()}`).join(", ")}`
    )
}

index.sort(
    (a, b) =>
        b.date.localeCompare(a.date) || b.manifest.localeCompare(a.manifest)
)
fs.writeFileSync(indexFile, JSON.stringify(index))
console.log(`Register: ${index.length} update(s)`)
