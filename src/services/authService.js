import { apiRequest } from './apiClient.js'
import { startSession } from '../utils/session.jsx'

const encodeUtf8ToBase64 = (value) => {
    const bytes = new TextEncoder().encode(value)
    let binary = ''
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte)
    })
    return btoa(binary)
}

export const login = async (username, password) => {
    const trimmedUsername = username.trim()
    const data = await apiRequest('/api/v1/login', {
        method: 'POST',
        auth: false,
        body: {
            username: trimmedUsername,
            password: encodeUtf8ToBase64(password),
        },
    })

    if (!data?.token) {
        throw new Error('La respuesta del servidor no incluyó un token de sesión.')
    }

    return startSession({
        token: data.token,
        type: data.type || 'Bearer',
        username: trimmedUsername,
    })
}
