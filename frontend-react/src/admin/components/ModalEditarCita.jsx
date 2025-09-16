import { useEffect, useState } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import { fetchClientes } from "../services/fetchClientes";
import { fetchServicios } from "../services/useServicios";
import { fetchSedes } from "../services/fetchSedes";
import { useProfesionalesPorServicio } from "../hooks/useProfesionalesPorServicio";
import { fetchClientePorId } from "../services/fetchClientes";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
function ModalEditarCita() {

const {id} = useParams();
const navigate = useNavigate();

  // Estados para manejar los datos del modal
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [sedes, setSede] = useState([]);
  const [servicioSeleccionado, setServicioSeleccionado] = useState("");
  const [profesionalId, setProfesionalId] = useState("");
  const [cargandoHorarios, setCargandoHorarios] = useState(false);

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
      console.log("Horarios disponibles:", data);
      
      if (data.length === 0 && fecha) {
        setMensaje({
          tipo: "error",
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
    const cliente = await fetchClientePorId(clienteId);
    setDatosCliente(cliente);
  };

  // Función para liberar la cita anterior cuando se cambia la fecha
  const liberarCitaAnterior = async (fechaAnterior, horaInicioAnterior, horaFinAnterior, profesionalAnterior) => {
    if (!fechaAnterior || !horaInicioAnterior || !horaFinAnterior || !profesionalAnterior) {
      return;
    }

    try {
      // Llamar al backend para liberar el horario anterior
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

  // Efecto para inicializar el formulario con los datos iniciales
  // Solo se ejecuta si datosIniciales tiene un valor
  useEffect(() => {
    if (datosIniciales && profesionales.length > 0) {
      let profesionalId = "";
      // Si es un número, úsalo directo
      if (
        typeof datosIniciales.profesional === "number" ||
        /^\d+$/.test(datosIniciales.profesional)
      ) {
        profesionalId = datosIniciales.profesional;
      } else {
        // Si es nombre, busca el id
        const profesionalObj = profesionales.find(
          (p) => p.nombre === datosIniciales.profesional
        );
        profesionalId = profesionalObj ? profesionalObj.id : "";
      }
      setFormData({
        id: datosIniciales.id,
        fecha: datosIniciales.fecha,
        estado: datosIniciales.estado,
        hora_inicio: datosIniciales.hora_inicio,
        hora_fin: datosIniciales.hora_fin,
        cliente: datosIniciales.cliente,
        profesional: profesionalId,
        servicio: datosIniciales.servicio,
        sede: datosIniciales.sede,
        profesional_id: datosIniciales.profesional_id,
        servicio_id: datosIniciales.servicio_id,
        sede_id: datosIniciales.sede_id,
        id_cliente: datosIniciales.id_cliente,
        
      });
    }
  }, [datosIniciales, profesionales]);

  // Efecto para cargar servicios y sedes
  useEffect(() => {
    fetchServicios().then((newServicio) => setServicios(newServicio));
    fetchSedes().then((newSede) => setSede(newSede));
  }, []);

  // Efecto para obtener horarios cuando cambie el servicio o profesional
  useEffect(() => {
    if (servicioSeleccionado && formData.profesional) {
      obtenerHorariosDisponibles(servicioSeleccionado, formData.profesional);
    }
  }, [servicioSeleccionado, formData.profesional]);

  // Efecto para obtener horarios cuando cambie la fecha
  useEffect(() => {
    if (servicioSeleccionado && formData.profesional && formData.fecha) {
      obtenerHorariosDisponibles(servicioSeleccionado, formData.profesional, formData.fecha);
    }
  }, [formData.fecha, servicioSeleccionado, formData.profesional]);

  // Efecto para obtener datos del cliente cuando se abra el modal
  useEffect(() => {
    if (datosIniciales?.id_cliente) {
      obtenerDatosCliente(datosIniciales.id_cliente);
    }
  }, [datosIniciales]);

  // Si el modal no está abierto, no renderizar nada
  if (!isOpen) return null;
  const handleClose = () => {
    OnClose();
  };

  // Manejar cambios en los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Si se cambia la fecha, liberar la cita anterior
    if (name === 'fecha') {
      const fechaAnterior = formData.fecha;
      const horaInicioAnterior = formData.hora_inicio;
      const horaFinAnterior = formData.hora_fin;
      const profesionalAnterior = formData.profesional;
      
      // Liberar la cita anterior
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
    e.preventDefault();  // Evita que el formulario se envíe automáticamente
    
    try {
      // Preparar los datos para enviar al backend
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
      
      // Cerrar el modal después de un breve delay
      setTimeout(() => {
        OnClose();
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

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full m-10 rounded-xl shadow-2xl p-6 relative dark:text-gray-100 border dark:border-gray-700 animate-fadeIn">
        <form onSubmit={handleSubmit} className="space-y-6">
          <h1 className="font-bold text-2xl mb-5 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-3">EDITAR CITA</h1>
          
          {/* Mensajes de estado */}
          {mensaje && (
            <div className={`p-4 rounded-lg border-2 ${
              mensaje.tipo === 'error' 
                ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800' 
                : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800'
            }`}>
              {mensaje.texto}
            </div>
          )}
          
          <h3 className="font-bold mb-4 text-gray-800 dark:text-white text-lg">INFORMACIÓN DEL PACIENTE</h3>
          {datosCliente ? (
            <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
              <div>
                <h2 className="font-semibold text-gray-700 dark:text-gray-300">Nombres: <span className="font-normal text-gray-600 dark:text-gray-400">{datosCliente.nombre}</span></h2>
              </div>
              <div>
                <h2 className="font-semibold text-gray-700 dark:text-gray-300">Apellidos: <span className="font-normal text-gray-600 dark:text-gray-400">{datosCliente.apellido}</span></h2>
              </div>
              <div>
                <h2 className="font-semibold text-gray-700 dark:text-gray-300">CÉDULA: <span className="font-normal text-gray-600 dark:text-gray-400">{datosCliente.cedula}</span></h2>
              </div>
              <div>
                <h2 className="font-semibold text-gray-700 dark:text-gray-300">CORREO: <span className="font-normal text-gray-600 dark:text-gray-400">{datosCliente.correo}</span></h2>
              </div>
              <div className="col-span-2">
                <h2 className="font-semibold text-gray-700 dark:text-gray-300">TELÉFONO: <span className="font-normal text-gray-600 dark:text-gray-400">{datosCliente.numero}</span></h2>
              </div>
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">Cargando información del paciente...</div>
          )}
          
          {/* Fila de 3 columnas */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            {/* SERVICIO */}
            <div className="flex-1">
              <label htmlFor="" className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">SERVICIO:</label>
              <select
                name="servicio"
                required
                value={formData.servicio}
                onChange={(e) => {
                  handleChange(e);
                  setServicioSeleccionado(e.target.value);
                }}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-gray-100 border-blue-500 dark:border-blue-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
              >
                <option value="">Seleccione un servicio</option>
                {servicios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
            
            {/* PROFESIONAL */}
            <div className="flex-1">
              <label className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">Profesional:</label>
              <Autocomplete
                sx={{
                  width: "100%",
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "transparent",
                    color: "inherit",
                    borderRadius: "8px",
                    borderColor: "rgb(59 130 246)",
                    "&:hover": {
                      borderColor: "rgb(37 99 235)",
                    },
                    "&.Mui-focused": {
                      borderColor: "rgb(59 130 246)",
                      boxShadow: "0 0 0 2px rgba(59, 130, 246, 0.2)",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: "inherit",
                  },
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "inherit",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "inherit",
                  },
                }}
                id="custom-input-profesional"
                options={profesionales}
                getOptionLabel={(option) =>
                  `${option.nombre} ${option.apellido}`
                }
                value={
                  profesionales.find((p) => p.id === formData.profesional) ||
                  null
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
                    size="small"
                    sx={{
                      bgcolor: "transparent",
                      color: "inherit",
                      borderRadius: "8px",
                      "& .MuiOutlinedInput-root": {
                        borderColor: "rgb(59 130 246)",
                        "&:hover": {
                          borderColor: "rgb(37 99 235)",
                        },
                        "&.Mui-focused": {
                          borderColor: "rgb(59 130 246)",
                          boxShadow: "0 0 0 2px rgba(59, 130, 246, 0.2)",
                        },
                      },
                    }}
                  />
                )}
              />
            </div>
            
            {/* SEDE */}
            <div className="flex-1">
              <label htmlFor="" className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">SEDE:</label>
              <select
                name="sede"
                value={formData.sede_id}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-800 dark:text-gray-100 border-blue-500 dark:border-blue-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                onChange={handleChange}
              >
                {sedes.map((se) => (
                  <option key={se.id} value={se.id}>
                    {se.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fila de campos restantes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* FECHA */}
            <div>
              <label htmlFor="" className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">FECHA:</label>
              {!servicioSeleccionado || !formData.profesional ? (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                  Seleccione primero servicio y profesional
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Mostrar fecha actual de la cita */}
                  <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">Fecha actual:</span> {formData.fecha}
                  </div>
                  
                  {/* Input para seleccionar nueva fecha */}
                  <div>
                    <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Seleccionar nueva fecha:</label>
                    <input
                      type="date"
                      name="fecha"
                      value={formData.fecha}
                      onChange={handleChange}
                      className="w-full border rounded-lg px-3 py-2 border-blue-500 dark:border-blue-400 dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                    />
                  </div>
                  
                  {/* Mostrar mensaje de carga o fechas disponibles */}
                  {cargandoHorarios ? (
                    <div className="text-sm text-blue-500 dark:text-blue-400 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border dark:border-blue-800">
                      Cargando horarios disponibles...
                    </div>
                  ) : fechasUnicas.length > 0 && (
                    <div className="text-sm text-gray-600 dark:text-gray-400 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Fechas con horarios disponibles:</span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {fechasUnicas
                          .filter(fecha => fecha !== formData.fecha)
                          .map((fecha) => (
                            <span 
                              key={fecha} 
                              className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-xs cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors border dark:border-blue-800"
                              onClick={() => setFormData(prev => ({ ...prev, fecha }))}
                            >
                              {fecha}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* ESTADO */}
            <div>
              <label htmlFor="" className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">ESTADO:</label>
              <select
                name="estado"
                onChange={handleChange}
                value={formData.estado}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-800 dark:text-gray-100 border-blue-500 dark:border-blue-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
              >
                <option value={formData.estado}>{formData.estado}</option>
                <option value="Confirmada">Confirmada</option>
                <option value="Cancelada">Cancelada</option>
                <option value="Finalizada">Finalizada</option>
                <option value="No asistió">No asistió</option>
                <option value="En proceso">En Proceso</option>
              </select>
            </div>
          </div>

          {/* Fila de horas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label htmlFor="" className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">HORA:</label>
              {!formData.fecha ? (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                  Seleccione primero una fecha
                </div>
              ) : cargandoHorarios ? (
                <div className="text-sm text-blue-500 dark:text-blue-400 mt-1 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border dark:border-blue-800">
                  Cargando horarios disponibles...
                </div>
              ) : combinacionesHoras.length === 0 ? (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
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
                  className="w-full border rounded-lg px-3 py-2 border-blue-500 dark:border-blue-400 dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                >
                  <option value="">Seleccione una hora</option>
                  {combinacionesHoras.map((h) => (
                    <option key={h.value} value={h.value}>
                      {h.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium shadow-lg hover:shadow-xl"
            >
              Actualizar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ModalEditarCita;
