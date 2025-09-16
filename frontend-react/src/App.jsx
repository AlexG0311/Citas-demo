import { Routes, Route, Navigate } from 'react-router-dom'
import Servicios from './admin/pages/Servicios'
import ListadoPersonal from './admin/pages/ListadoPersonal'
import CrearServicio from './admin/pages/CrearServicio'
import SedesListado from './admin/pages/SedesListado'
import Citas from './admin/pages/Citas'
import EditarCita from './admin/pages/EditarCita'
import Login from './admin/pages/Login'
import Horario from './admin/pages/Horario'

import LoginCliente from './client/pages/LoginCliente'
import ClienteInicio from './client/pages/ClienteInicio'
import AgendarCita from './client/pages/AgendarCita'
import CitasCliente from './client/pages/CitasCliente'
import CrearHorario from './admin/components/CrearHorario'
import './App.css';

import LoginProfesional from './profesional/pages/LoginProfesional'
import InicioProfesional from './profesional/pages/InicioProfesional'
import PrivateRoute from './admin/pages/PrivateRoute'
import {Dashboard} from './admin/pages/Dashboard'
  
function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/cliente/Login" />} />
      <Route path="/cliente/login" element={<LoginCliente/>} />
      <Route path="/cliente/perfil" element={<ClienteInicio/>} />
      <Route path="/cliente/agendar" element={<AgendarCita/>} />
      <Route path="/cliente/mis_citas" element={<CitasCliente/>} />
      <Route path="/Login" element={<Login/>} />

      <Route element={<PrivateRoute/>}>
      <Route path="/Dashboard" element={<Dashboard/>}/>
      <Route path="/servicios/listado" element={<CrearServicio />} />
      <Route path="/servicios/crear" element={<Servicios />} />
      <Route path="/personal/listado" element={<ListadoPersonal />} />
    
      <Route path="/citas" element={<Citas />} />
      <Route path="/citas/:id/editar" element={<EditarCita />} />
      <Route path="/horario" element={<Horario />} />
   
      <Route path="/sedes/listado" element={<SedesListado />} />
      <Route path="/horario/crear" element={<CrearHorario/>} />
      </Route>


      <Route path="/profesional/login" element={<LoginProfesional />} />
      <Route path="/profesional" element={<InicioProfesional />} />
     
    </Routes>
  )
}

export default App
