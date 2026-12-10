import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { InputText } from 'primereact/inputtext'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Message } from 'primereact/message'
import 'primeflex/primeflex.css'
import './Login.css'
import { hasSession } from '../../utils/session.jsx'
import { login } from '../../services/authService.js'
import { ApiError } from '../../services/apiClient.js'

const formatRemainingTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins > 0) {
        return `${mins} min ${String(secs).padStart(2, '0')} s`
    }
    return `${secs} s`
}

const Login = () => {
    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [lockoutSeconds, setLockoutSeconds] = useState(0)

    useEffect(() => {
        if (hasSession()) {
            navigate('/asesorhub/dashboard', { replace: true })
        }
    }, [navigate])

    useEffect(() => {
        if (lockoutSeconds <= 0) return undefined

        const timer = setInterval(() => {
            setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0))
        }, 1000)

        return () => clearInterval(timer)
    }, [lockoutSeconds])

    const handleLogin = async (e) => {
        e.preventDefault()
        if (isSubmitting || lockoutSeconds > 0) return

        setErrorMessage('')
        setIsSubmitting(true)

        try {
            await login(username, password)
            navigate('/asesorhub/dashboard', { replace: true })
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.status === 429) {
                    const retrySeconds = error.retryAfterSeconds || 15 * 60
                    setLockoutSeconds(retrySeconds)
                    setErrorMessage('Has superado el límite de 5 intentos fallidos.')
                } else if (error.status === 401) {
                    setErrorMessage('Usuario o contraseña incorrectos.')
                } else {
                    setErrorMessage(error.message || 'No se pudo iniciar sesión.')
                }
            } else {
                setErrorMessage(error?.message || 'Error inesperado al iniciar sesión.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    const isLocked = lockoutSeconds > 0
    const displayMessage = isLocked
        ? `Demasiados intentos fallidos. Vuelve a intentarlo en ${formatRemainingTime(lockoutSeconds)}.`
        : errorMessage

    return (
        <div className="login-container">
            <Card title="Iniciar Sesión" className="login-card">
                <img src="/asesorhub/logo.svg" alt="Logo" className="login-logo" />
                {displayMessage && (
                    <Message
                        severity={isLocked ? 'warn' : 'error'}
                        text={displayMessage}
                        className="p-mb-3 w-full"
                    />
                )}
                <form onSubmit={handleLogin} className="p-fluid">
                    <div className="p-field">
                        <label htmlFor="username">Usuario</label>
                        <InputText
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={isSubmitting || isLocked}
                            autoComplete="username"
                            required
                        />
                    </div>
                    <div className="p-field">
                        <label htmlFor="password">Contraseña</label>
                        <InputText
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isSubmitting || isLocked}
                            autoComplete="current-password"
                            required
                        />
                    </div>
                    <Button
                        type="submit"
                        label={isSubmitting ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                        loading={isSubmitting}
                        disabled={isSubmitting || isLocked}
                        className="p-mt-2"
                    />
                </form>
            </Card>
        </div>
    )
}

export default Login
