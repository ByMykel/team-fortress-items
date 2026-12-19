/*
 * One download per API file per session. The same file is often wanted by
 * two places at once (a list and the item lookup), so the promise is shared
 * and the JSON is parsed once. Results are shared references: treat them as
 * read-only.
 */
const cache = new Map<string, Promise<unknown>>()

export function cachedGet<T = unknown>(url: string): Promise<T> {
    let request = cache.get(url)
    if (!request) {
        request = fetch(url).then((res) => {
            if (!res.ok)
                throw new Error(`${res.status} ${res.statusText}: ${url}`)
            return res.json()
        })
        // Failed requests can be retried
        request.catch(() => cache.delete(url))
        cache.set(url, request)
    }
    return request as Promise<T>
}
