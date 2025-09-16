import React, { useState, useEffect } from 'react';
import fetchModalidad from '../../services/fetchModalidad';
import { fetchServicios } from '../../services/fetchServicios';
import { useProfesionalesPorServicio } from '../../hooks/useProfesionalesPorServicio';

export const FormGetHorarios = ({onBuscar, onInfo}) => {

const [servicios, setServicios] = useState([]);
const [modalidades, setModalidades] = useState([]);
const [documento, setDocumento] = useState('');
const [modalidadSeleccionada, setModalidadSeleccionada] = useState('');
const [servicioSeleccionado, setServicioSeleccionado] = useState('');
const [fecha, setFecha] = useState('');

function buscarHorarios() {
 onBuscar({ servicioSeleccionado, modalidadSeleccionada, profesionalSeleccionado, fecha })

}

   useEffect(() => {
  
      fetchServicios().then(data => setServicios(data));
      fetchModalidad().then(data => setModalidades(data));
      onInfo({documento, profesionalSeleccionado, servicioSeleccionado, buscarHorarios});
     
    }, []);

    
 // profesionales según servicio
  const { 
    profesionales,profesionalSeleccionado, setProfesionalSeleccionado
  } = useProfesionalesPorServicio(servicioSeleccionado);

  return (
    <div className="form-get-horarios">
     
        <div>
          <label className="block text-sm font-medium ">
            Número de documento del paciente
          </label>
          <input
            type="text"
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            className="border px-3 py-2 rounded w-full mt-1 border-gray-700 
                              focus:border-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            placeholder="Ingrese su número de documento"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Servicio</label>
          <select
            value={servicioSeleccionado}
            onChange={(e) => setServicioSeleccionado(e.target.value)}
            className="border px-3 py-2 rounded w-full mt-1 dark:bg-[#1c1d1e] bg-white
                      border px-3 py-2 rounded w-full mt-1 border-gray-700 
                      focus:border-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
          >
            <option value="">Seleccione un servicio</option>
            {servicios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Profesional</label>
          <select
            value={profesionalSeleccionado}
            onChange={(e) => setProfesionalSeleccionado(e.target.value)}
            className="border px-3 py-2 rounded w-full mt-1 dark:bg-[#1c1d1e]
                      border px-3 py-2 rounded w-full mt-1 border-gray-700 
                              focus:border-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition "
          >
            <option value="">Seleccione un profesional</option>
            {profesionales.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium ">Modalidad</label>
          <select
            value={modalidadSeleccionada}
            onChange={(e) => setModalidadSeleccionada(e.target.value)}
            className="border px-3 py-2 rounded w-full mt-1 dark:bg-[#1c1d1e]
                      border px-3 py-2 rounded w-full mt-1 border-gray-700 
                              focus:border-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
          >
            <option value="">Seleccione una modalidad</option>
            {modalidades.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Fecha (opcional)</label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="border px-3 py-2 rounded w-full mt-1
                      border px-3 py-2 rounded w-full mt-1 border-gray-700 
                              focus:border-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
          />
        </div>

        <button
          onClick={buscarHorarios}
          className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Buscar horarios disponibles
        </button>
      </div>

  );
};
