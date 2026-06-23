import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import PublicRoute from "./components/PublicRoute"
import PrivateRoute from "./components/PrivateRoute"
import Layout from "./components/Layout"

import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Register from "./pages/Register"
import RequestResetPassword from "./pages/RequestResetPassword"
import ResetPassword from "./pages/ResetPassword"
import FirebaseActionHandler from "./components/FirebaseActionHandler"

import Perfil from "./pages/Perfil"
import EditarPerfil from "./pages/EditarPerfil"
import ChangePassword from "./pages/ChangePassword"
import NovoPercurso from "./pages/NovoPercurso"
import EditarPercurso from "./pages/EditarPercurso"
import VerPercurso from "./pages/VerPercurso"
import OsMeusPercursos from "./pages/OsMeusPercursos"
import Explorar from "./pages/Explorar"
import Favoritos from "./pages/Favoritos"
import Utilizadores from "./pages/Utilizadores"
import GerirComunidade from "./pages/GerirComunidade"

const L = (Page) => <Layout><Page /></Layout>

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
                        <Route path="/dashboard" element={L(Explorar)} />
                        <Route path="/dashboard/change-password" element={L(ChangePassword)} />
                        <Route path="/perfil" element={L(Perfil)} />
                        <Route path="/perfil/:uid" element={L(Perfil)} />
                        <Route path="/perfil/editar" element={L(EditarPerfil)} />

                        <Route path="/os-meus-percursos" element={L(OsMeusPercursos)} />
                        <Route path="/favoritos" element={L(Favoritos)} />
                        <Route path="/utilizadores" element={L(Utilizadores)} />
                        <Route path="/comunidade" element={L(GerirComunidade)} />
                        <Route path="/percurso/novo" element={L(NovoPercurso)} />
                        <Route path="/percurso/:id" element={L(VerPercurso)} />
                        <Route path="/percurso/:id/editar" element={L(EditarPercurso)} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}
