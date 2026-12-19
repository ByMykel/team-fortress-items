import { cachedGet } from "../utils/apiCache"

const API_BASE =
    "https://raw.githubusercontent.com/ByMykel/team-fortress-api/main/public/api/en"

export const apiUrl = (file: string) => `${API_BASE}/${file}.json`

export const fetchApiFile = <T>(file: string) => cachedGet<T>(apiUrl(file))
