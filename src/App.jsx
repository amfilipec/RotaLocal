import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import PublicRoute from "./components/PublicRoute"
import PrivateRoute from "./components/PrivateRoute"

import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Register from "./pages/Register"
import RequestResetPassword from "./pages/RequestResetPassword"
import ResetPassword from "./pages/ResetPassword"
import FirebaseActionHandler from "./components/FirebaseActionHandler"
import BemVindo from "./pages/BemVindo"

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/__/auth/action" element={<FirebaseActionHandler />} />

                    <Route element={<PublicRoute />}>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/reset-password" element={<RequestResetPassword />} />
                        <Route path="/reset-password/confirm" element={<ResetPassword />} />
                    </Route>

                    <Route element={<PrivateRoute />}>
                        <Route path="/dashboard" element={<BemVindo />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}
