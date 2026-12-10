export const DEFAULT_SESSION_DURATION = 60 * 60 * 1000 // 60 minutos (fallback si el JWT no trae exp)
export const SESSION_CHECK_INTERVAL = 60 * 1000 // 1 minuto
const SESSION_KEY = 'user_session'

const decodeJwtPayload = (token) => {
    try {
        const parts = token.split('.')
        if (parts.length !== 3) return null
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
        const binary = atob(padded)
        const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0))
        const json = new TextDecoder().decode(bytes)
        return JSON.parse(json)
    } catch {
        return null
    }
}

export const startSession = ({ token, type = 'Bearer', username }) => {
    const payload = decodeJwtPayload(token)
    const expiry = payload?.exp ? payload.exp * 1000 : Date.now() + DEFAULT_SESSION_DURATION
    const roles = Array.isArray(payload?.roles) ? payload.roles : []

    const sessionData = {
        token,
        type,
        username: payload?.sub || username || '',
        roles,
        expiry,
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData))
    return sessionData
}

export const getSession = () => {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null

    try {
        const sessionData = JSON.parse(raw)
        if (!sessionData?.token) {
            localStorage.removeItem(SESSION_KEY)
            return null
        }

        if (sessionData.expiry && Date.now() > sessionData.expiry) {
            localStorage.removeItem(SESSION_KEY)
            return null
        }

        return sessionData
    } catch {
        localStorage.removeItem(SESSION_KEY)
        return null
    }
}

export const clearSession = () => {
    localStorage.removeItem(SESSION_KEY)
}

export const hasSession = () => {
    return Boolean(getSession()?.token)
}

export const getAuthToken = () => {
    return getSession()?.token || null
}

export const getAuthHeader = () => {
    const session = getSession()
    if (!session?.token) return null
    return `${session.type || 'Bearer'} ${session.token}`
}

const hasRole = (roleName) => {
    const roles = getSession()?.roles || []
    return roles.includes(roleName) || roles.includes(`ROLE_${roleName}`)
}

export const isUser = () => hasRole('USER')

export const isAdmin = () => hasRole('ADMIN')

export const getApiBaseUrl = () => {
    const configured = import.meta.env.VITE_API_URL || 'http://localhost:8080/asesorhub-backoffice'
    return configured.replace(/\/+$/, '')
}

export const getApplicationDomain = getApiBaseUrl
