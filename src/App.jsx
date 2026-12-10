import { BrowserRouter as Router, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import 'primereact/resources/themes/lara-light-green/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeflex/primeflex.css'
import 'primeicons/primeicons.css'
import LoginPage from './pages/commons/LoginPage.jsx'
import DashboardPage from './pages/commons/DashboardPage.jsx'
import PatientPage from './pages/patients/PatientPage.jsx'
import DeletePatientPage from './pages/patients/DeletePatientPage.jsx'
import SearchResultPage from './pages/commons/SearchResultPage.jsx'
import AppointmentPage from './pages/appointment/AppointmentPage.jsx'
import VaccineAndTreatmentControlPage from './pages/vaccine/VaccineAndTreatmentControlPage.jsx'
import { hasSession, SESSION_CHECK_INTERVAL } from './utils/session.jsx'
import { useEffect } from 'react'

const PUBLIC_PATHS = ['/asesorhub', '/asesorhub/', '/asesorhub/login']

function ProtectedRoute() {
    if (!hasSession()) {
        return <Navigate to="/asesorhub/login" replace />
    }
    return <Outlet />
}

function InnerApp() {
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        const interval = setInterval(() => {
            if (!PUBLIC_PATHS.includes(location.pathname) && !hasSession()) {
                navigate('/asesorhub/login', { replace: true })
            }
        }, SESSION_CHECK_INTERVAL)
        return () => clearInterval(interval)
    }, [location.pathname, navigate])

    return (
        <Routes>
            <Route path="/asesorhub" element={<LoginPage />} />
            <Route path="/asesorhub/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
                <Route path="/asesorhub/dashboard" element={<DashboardPage />} />
                <Route path="/asesorhub/new-patient" element={<PatientPage />} />
                <Route path="/asesorhub/delete-patient" element={<DeletePatientPage />} />
                <Route path="/asesorhub/search-result" element={<SearchResultPage />} />
                <Route path="/asesorhub/apointment" element={<AppointmentPage />} />
                <Route path="/asesorhub/vaccine" element={<VaccineAndTreatmentControlPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/asesorhub/login" replace />} />
        </Routes>
    )
}

function App() {
    return (
        <div className="App">
            <Router>
                <InnerApp />
            </Router>
        </div>
    )
}

export default App
