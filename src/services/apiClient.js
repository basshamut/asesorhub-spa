import { clearSession, getApiBaseUrl, getAuthHeader } from '../utils/session.jsx'

export class ApiError extends Error {
    constructor(message, { status = 0, retryAfterSeconds = null, details = null } = {}) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.retryAfterSeconds = retryAfterSeconds
        this.details = details
    }
}

const parseResponseBody = async (response) => {
    const contentType = response.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
        try {
            return await response.json()
        } catch {
            return null
        }
    }
    try {
        const text = await response.text()
        return text || null
    } catch {
        return null
    }
}

export const apiRequest = async (path, { method = 'GET', body, headers = {}, auth = true } = {}) => {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const url = `${getApiBaseUrl()}${normalizedPath}`

    const requestHeaders = {
        Accept: 'application/json',
        ...headers,
    }

    if (body !== undefined) {
        requestHeaders['Content-Type'] = 'application/json'
    }

    if (auth) {
        const authHeader = getAuthHeader()
        if (authHeader) {
            requestHeaders.Authorization = authHeader
        }
    }

    let response
    try {
        response = await fetch(url, {
            method,
            headers: requestHeaders,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        })
    } catch (networkError) {
        throw new ApiError('No se pudo conectar con el servidor. Verifica tu conexión o la URL del backend.', {
            status: 0,
            details: networkError,
        })
    }

    const data = await parseResponseBody(response)

    if (!response.ok) {
        if (response.status === 401 && auth) {
            clearSession()
        }

        const retryAfterHeader = response.headers.get('Retry-After')
        const parsedRetryAfter = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : null
        const retryAfterSeconds = Number.isFinite(parsedRetryAfter) ? parsedRetryAfter : null

        const message =
            (data && typeof data === 'object' && data.message) ||
            (typeof data === 'string' && data) ||
            `Error en la petición (HTTP ${response.status})`

        throw new ApiError(message, {
            status: response.status,
            retryAfterSeconds,
            details: data,
        })
    }

    return data
}
