import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import { fetchServicios } from "../services/fetchServicios";
import { fetchSedes } from "../services/fetchSedes";
import { useProfesionalesPorServicio } from "../hooks/useProfesionalesPorServicio";
import { fetchClientePorId } from "../services/fetchClientes";

function EditarCita() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Estados para manejar los datos de la página
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [sedes, setSede] = useState([]);
  const [servicioSeleccionado, setServicioSeleccionado] = useState("");
  const [profesionalId, setProfesionalId] = useState("");
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [cargando, setCargando] = useState(true);

  // Estado para manejar los datos del formulario
  const [formData, setFormData] = useState({
    id: "",
    fecha: "",
    estado: "",
    hora_inicio: "",
    hora_fin: "",
    cliente: "",
    profesional: "",
    profesional_id: "",
    servicio: "",
    servicio_id: "",
    sede: "",
    sede_id: "",
    id_cliente: "",
  });

  // Agregar estado para los datos del cliente
  const [datosCliente, setDatosCliente] = useState(null);

  // Obtener los profesionales según el servicio seleccionado
  const { profesionales } = useProfesionalesPorServicio(servicioSeleccionado);

  // Función para obtener datos de la cita
  const obtenerCita = async () => {
    try {
      const response = await fetch(`http://localhost:5000/citas/${id}`);
      const cita = await response.json();
      
      console.log('📋 Datos de la cita recibidos:', cita);
      
      // Establecer el servicio seleccionado primero
      setServicioSeleccionado(cita.servicio_id);
      
      setFormData({
        id: cita.id,
        fecha: cita.fecha,
        estado: cita.estado,
        hora_inicio: cita.hora_inicio,
        hora_fin: cita.hora_fin,
        cliente: cita.cliente,
        profesional: cita.profesional, // Este es el ID del profesional
        profesional_id: cita.profesionales_id,
        servicio: cita.servicio, // Este es el ID del servicio
        servicio_id: cita.servicios_id,
        sede: cita.sede_id,
        sede_id: cita.sede_id,
        id_cliente: cita.clientes_id,
      });
      
      console.log('🔄 FormData establecido:', {
        servicio: cita.servicio_id,
        profesional: cita.profesional_id,
        sede: cita.sede_id
      });
      
      setCargando(false);
    } catch (error) {
      console.error("Error al obtener la cita:", error);
      setMensaje({
        tipo: "error",
        texto: "Error al cargar los datos de la cita",
      });
      setCargando(false);
    }
  };

  // Función para obtener horarios disponibles
  const obtenerHorariosDisponibles = async (servicioId, profesionalId, fecha = null) => {
    if (!servicioId || !profesionalId) {
      setMensaje({
        tipo: "error",
        texto: "Faltan parámetros obligatorios para consultar horarios.",
      });
      return;
    }
    setCargandoHorarios(true);
    setMensaje(null);

    let url = `http://localhost:5000/horarios-disponibles?servicio_id=${servicioId}&profesional_id=${profesionalId}`;
    if (fecha) {
      url += `&fecha=${fecha}`;
    }

    try {
      const response = await fetch(url);
      const data = await response.json();
      setHorariosDisponibles(data);
      
      if (data.length === 0 && fecha) {
        setMensaje({
          tipo: "warning",
          texto: "No hay horarios disponibles para la fecha seleccionada.",
        });
      }
    } catch (error) {
      console.error("Error al obtener horarios:", error);
      setMensaje({
        tipo: "error",
        texto: "Error al obtener los horarios disponibles.",
      });
    } finally {
      setCargandoHorarios(false);
    }
  };

  // Función para obtener datos del cliente
  const obtenerDatosCliente = async (clienteId) => {
    if (!clienteId) return;
    try {
      const cliente = await fetchClientePorId(clienteId);
      setDatosCliente(cliente);
    } catch (error) {
      console.error("Error al obtener datos del cliente:", error);
    }
  };

  // Función para liberar la cita anterior cuando se cambia la fecha
  const liberarCitaAnterior = async (fechaAnterior, horaInicioAnterior, horaFinAnterior, profesionalAnterior) => {
    if (!fechaAnterior || !horaInicioAnterior || !horaFinAnterior || !profesionalAnterior) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/liberar-horario`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fecha: fechaAnterior,
          hora_inicio: horaInicioAnterior,
          hora_fin: horaFinAnterior,
          profesional_id: profesionalAnterior
        }),
      });

      if (!response.ok) {
        console.error('Error al liberar horario anterior');
      }
    } catch (error) {
      console.error('Error al liberar horario anterior:', error);
    }
  };

  // Efecto para cargar datos iniciales
  useEffect(() => {
    obtenerCita();
  }, [id]);

  // Efecto para cargar servicios y sedes
  useEffect(() => {
    fetchServicios().then((newServicio) => setServicios(newServicio));
    fetchSedes().then((newSede) => setSede(newSede));
  }, []);

  // Efecto para obtener horarios cuando cambie el servicio o profesional
  useEffect(() => {
    console.log(' useEffect horarios - servicioSeleccionado:', servicioSeleccionado);
    console.log(' useEffect horarios - formData.profesional:', formData.profesional_id);
    
    if (servicioSeleccionado && formData.profesional_id && !cargando) {
      console.log('✅ Cargando horarios...');
      obtenerHorariosDisponibles(servicioSeleccionado, formData.profesional_id);
    }
  }, [servicioSeleccionado, formData.profesional_id, cargando]);

  // Efecto para obtener horarios cuando cambie la fecha
  useEffect(() => {
    if (servicioSeleccionado && formData.profesional_id && formData.fecha && !cargando) {
      obtenerHorariosDisponibles(servicioSeleccionado, formData.profesional_id, formData.fecha);
    }
  }, [formData.fecha, servicioSeleccionado, formData.profesional_id, cargando]);

  // Eliminar el useEffect duplicado que estaba causando problemas
  // useEffect(() => {
  //   if (!cargando && servicioSeleccionado && formData.profesional) {
  //     obtenerHorariosDisponibles(servicioSeleccionado, formData.profesional, formData.fecha);
  //   }
  // }, [cargando, servicioSeleccionado, formData.profesional]);

  // Efecto para obtener datos del cliente
  useEffect(() => {
    console.log('🔄 useEffect cliente - id_cliente:', formData?.id_cliente);
    if (formData?.id_cliente) {
      console.log('✅ Obteniendo datos del cliente...');
      obtenerDatosCliente(formData.id_cliente);
    }
  }, [formData.id_cliente]);

  // Manejar cambios en los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Si se cambia la fecha, liberar la cita anterior
    if (name === 'fecha') {
      const fechaAnterior = formData.fecha;
      const horaInicioAnterior = formData.hora_inicio;
      const horaFinAnterior = formData.hora_fin;
      const profesionalAnterior = formData.profesional;
      
      if (fechaAnterior && horaInicioAnterior && horaFinAnterior && profesionalAnterior) {
        liberarCitaAnterior(fechaAnterior, horaInicioAnterior, horaFinAnterior, profesionalAnterior);
      }
      
      setFormData((prev) => ({ 
        ...prev, 
        [name]: value,
        hora_inicio: "",
        hora_fin: ""
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Manejar el envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const datosParaEnviar = {
        fecha: formData.fecha,
        estado: formData.estado,
        hora_inicio: formData.hora_inicio,
        hora_fin: formData.hora_fin,
        Clientes_id: formData.id_cliente,
        profesionales_id: formData.profesional_id,
        servicios_id: formData.servicio_id,
        sede_id: formData.sede_id
      };

      const response = await fetch(`http://localhost:5000/citas/${formData.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datosParaEnviar),
      });

      if (!response.ok) {
        throw new Error("Error al actualizar la cita");
      }

      const result = await response.json();
      
      setMensaje({
        tipo: "success",
        texto: "Cita actualizada correctamente",
      });
      
      // Redirigir después de un breve delay
      setTimeout(() => {
        navigate('/citas');
      }, 2000);
      
    } catch (error) {
      console.error('Error:', error);
      setMensaje({
        tipo: "error",
        texto: "Error al actualizar la cita: " + error.message,
      });
    }
    
    setTimeout(() => setMensaje(null), 3000);
  };

  const combinacionesHoras = horariosDisponibles.map((h) => ({
    value: `${h.hora_inicio}-${h.hora_fin}`,
    label: `${h.hora_inicio} - ${h.hora_fin}`,
  }));

  const fechasUnicas = Array.from(
    new Set(horariosDisponibles.map((h) => h.fecha))
  );

  // Agregar logs en el render para debuggear
  console.log('🎯 Render - cargando:', cargando);
  console.log('🎯 Render - formData:', formData);
  console.log('🎯 Render - servicioSeleccionado:', servicioSeleccionado);
  console.log('🎯 Render - datosCliente:', datosCliente);

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Cargando cita...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header con Breadcrumb */}
      <div className="bg-white dark:bg-[#1c1d1e] border-b dark:border-white/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-4">
              <li>
                <button
                  onClick={() => navigate('/citas')}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Citas
                </button>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="flex-shrink-0 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="ml-4 text-sm font-medium text-gray-500 dark:text-gray-400">Editar Cita #{id}</span>
                </div>
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-[#1c1d1e] rounded-xl shadow-lg border dark:border-gray-700">
          {/* Header del Formulario */}
          <div className="px-6 py-4 border-b dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Editar Cita #{id}</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Modifica los detalles de la cita médica
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Mensajes de estado */}
            {mensaje && (
              <div className={`p-4 rounded-lg border-2 ${
                mensaje.tipo === 'error' 
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800' 
                  : mensaje.tipo === 'warning'
                  ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800'
                  : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800'
              }`}>
                <div className="flex items-center">
                  {mensaje.tipo === 'error' && (
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  )}
                  {mensaje.tipo === 'warning' && (
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 00 2 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  )}
                  {mensaje.tipo === 'success' && (
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                  {mensaje.texto}
                </div>
              </div>
            )}
            
            {/* Información del Paciente */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                INFORMACIÓN DEL PACIENTE
              </h3>
              
              {datosCliente ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Nombres</span>
                    <p className="text-gray-900 dark:text-white font-medium">{datosCliente.nombre}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Apellidos</span>
                    <p className="text-gray-900 dark:text-white font-medium">{datosCliente.apellido}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Cédula</span>
                    <p className="text-gray-900 dark:text-white font-medium">{datosCliente.cedula}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Correo</span>
                    <p className="text-gray-900 dark:text-white font-medium">{datosCliente.correo}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Teléfono</span>
                    <p className="text-gray-900 dark:text-white font-medium">{datosCliente.numero}</p>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 dark:text-gray-400 text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  Cargando información del paciente...
                </div>
              )}
            </div>

            {/* Configuración de la Cita */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-black dark:text-white border-b dark:border-gray-700 pb-2">
                CONFIGURACIÓN DE LA CITA
              </h3>
              
              {/* Fila de 3 columnas */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* SERVICIO */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Servicio *
                  </label>
                  <select
                    name="servicio"
                    required
                    value={formData.servicio}
                    onChange={(e) => {
                      handleChange(e);
                      setServicioSeleccionado(e.target.value);
                    }}
                    className="w-full px-4 py-3 text-black dark:text-white border rounded-lg dark:bg-[#1c1d1e] dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                  >
                                          <option value="" className="text-black">Seleccione un servicio</option>
                      {servicios.map((s) => (
                        <option key={s.id} value={s.id} className="text-black">
                          {s.nombre}
                        </option>
                      ))}
                  </select>
                </div>
                
                {/* PROFESIONAL */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Profesional *
                  </label>
         <Autocomplete
  sx={{
    width: "100%",
    "& .MuiOutlinedInput-root": {
      bgcolor: "black", // fondo del input
      color: "#ffffffff", // texto oscuro
      borderRadius: "8px",
      "& fieldset": {
        borderColor: "rgba(255, 255, 255, 1)", // gris claro
      },
      "&:hover fieldset": {
        borderColor: "rgba(255, 255, 255, 1)", // gris un poco más fuerte
      },
      "&.Mui-focused fieldset": {
        borderColor: "#2563EB", // azul acento en focus
        boxShadow: "0 0 0 2px rgba(37, 99, 235, 0.2)",
      },
    },
    "& .MuiInputLabel-root": {
      color: "#4B5563", // gris medio para label
      "&.Mui-focused": {
        color: "#2563EB", // azul cuando está enfocado
      },
    },
    "& .MuiAutocomplete-popupIndicator": {
      color: "#6B7280", // icono gris
    },
    "& .MuiAutocomplete-clearIndicator": {
      color: "#6B7280", // icono gris
    },
  }}
  id="custom-input-profesional"
  options={profesionales}
  getOptionLabel={(option) => `${option.nombre} ${option.apellido}`}
  value={
    profesionales.find((p) => p.id === formData.profesional) || null
  }
  onChange={(event, newValue) => {
    setFormData((prev) => ({
      ...prev,
      profesional: newValue ? newValue.id : "",
    }));
  }}
  renderInput={(params) => (
    <TextField
      {...params}
      placeholder="Seleccione un profesional"
      variant="outlined"
      size="medium"
    />
  )}
/>

                </div>
                
                {/* SEDE */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Sede *
                  </label>
                  <select
                    name="sede"
                    value={formData.sede_id}
                    className="w-full px-4 py-3 text-black border rounded-lg dark:bg-[#1c1d1e] dark:text-white dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                    onChange={handleChange}
                  >
                    {sedes.map((se) => (
                      <option key={se.id} value={se.id} className="text-black">
                        {se.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fila de fecha y estado */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* FECHA */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Fecha *
                  </label>
                  {!servicioSeleccionado || !formData.profesional ? (
                    <div className="text-sm text-black dark:text-gray-400 p-4 bg-gray-50 dark:bg-[#1c1d1e] rounded-lg border dark:border-gray-700">
                      Seleccione primero servicio y profesional
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Mostrar fecha actual de la cita */}
                      <div className="text-sm text-black dark:text-gray-400 bg-gray-100 dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                        <span className="font-medium text-black dark:text-gray-300">Fecha actual:</span> {formData.fecha}
                      </div>
                      
                      {/* Input para seleccionar nueva fecha */}
                      <div>
                        <label className="text-sm text-black dark:text-gray-400 block mb-2">Seleccionar nueva fecha:</label>
                        <input
                          type="date"
                          name="fecha"
                          value={formData.fecha}
                          onChange={handleChange}
                          className="w-full px-4 py-3 text-black border rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                        />
                      </div>
                      
                      {/* Mostrar mensaje de carga o fechas disponibles */}
                      {cargandoHorarios ? (
                        <div className="text-sm text-blue-500 dark:text-blue-400 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border dark:border-blue-800">
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                            Cargando horarios disponibles...
                          </div>
                        </div>
                      ) : fechasUnicas.length > 0 && (
                        <div className="text-sm text-black dark:text-gray-400 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                          <span className="font-medium text-black dark:text-gray-300">Fechas con horarios disponibles:</span>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {fechasUnicas
                              .filter(fecha => fecha !== formData.fecha)
                              .map((fecha) => (
                                <button
                                  key={fecha} 
                                  type="button"
                                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-xs hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors border dark:border-blue-800"
                                  onClick={() => setFormData(prev => ({ ...prev, fecha }))}
                                >
                                  {fecha}
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* ESTADO */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Estado *
                  </label>
                  <select
                    name="estado"
                    onChange={handleChange}
                    value={formData.estado}
                    className="w-full px-4 py-3 text-black border rounded-lg dark:bg-[#1c1d1e] dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                  >
                    <option value={formData.estado} className="text-black">{formData.estado}</option>
                    <option value="Confirmada" className="text-black">Confirmada</option>
                    <option value="Cancelada" className="text-black">Cancelada</option>
                    <option value="Finalizada" className="text-black">Finalizada</option>
                    <option value="No asistió" className="text-black">No asistió</option>
                    <option value="En proceso" className="text-black">En Proceso</option>
                  </select>
                </div>
              </div>

              {/* Hora */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Hora *
                  </label>
                  {!formData.fecha ? (
                    <div className="text-sm text-black dark:text-gray-400 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                      Seleccione primero una fecha
                    </div>
                  ) : cargandoHorarios ? (
                    <div className="text-sm text-blue-500 dark:text-blue-400 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border dark:border-blue-800">
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                        Cargando horarios disponibles...
                      </div>
                    </div>
                  ) : combinacionesHoras.length === 0 ? (
                    <div className="text-sm text-black dark:text-gray-400 p-4 bg-gray-50 dark:bg-[#1c1d1e] rounded-lg border dark:border-gray-700">
                      No hay horarios disponibles para esta fecha
                    </div>
                  ) : (
                    <select
                      name="hora"
                      value={
                        formData.hora_inicio && formData.hora_fin
                          ? `${formData.hora_inicio}-${formData.hora_fin}`
                          : ""
                      }
                      onChange={(e) => {
                        const [inicio, fin] = e.target.value.split("-");
                        setFormData((prev) => ({
                          ...prev,
                          hora_inicio: inicio,
                          hora_fin: fin,
                        }));
                      }}
                      className="w-full px-4 py-3 text-black border rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                    >
                      <option value="" className="text-black">Seleccione una hora</option>
                      {combinacionesHoras.map((h) => (
                        <option key={h.value} value={h.value} className="text-black">
                          {h.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t dark:border-gray-700">
              <button
                type="button"
                onClick={() => navigate('/citas')}
                className="w-full sm:w-auto px-6 py-3 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium shadow-lg hover:shadow-xl"
              >
                Actualizar Cita
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditarCita;

