import { useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useNavigate } from "react-router-dom";

const CrearHorario = () => {

const url = "http://localhost:5000/horario";

const navigate = useNavigate()

  const [formData, setFormData] = useState({
    estado: "libre",
    fecha: new Date().toISOString().split("T")[0],
    hora_inicio: "",
    hora_fin: "",
    profesionales_id: "",
    modalidad_id: "",
    sede_id: "", // Nuevo campo
  });

  const [profesionales, setProfesionales] = useState([]);
  const [Mensaje, setMensaje] = useState(false);
  const [modalidades, setModalidades] = useState([]);
  const [sedes, setSedes] = useState([]); // Lista de sedes
  const [selected, setSelected] = useState(new Date());
  const [mensajeEstado, setMensajeEstado] = useState({ tipo: '', texto: '' });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/profesionales")
      .then((res) => res.json())
      .then((data) => setProfesionales(data));

    fetch("http://localhost:5000/modalidad")
      .then((res) => res.json())
      .then((data) => setModalidades(data));

    fetch("http://localhost:5000/sedes") // Obtener sedes
      .then((res) => res.json())
      .then((data) => setSedes(data));
  }, []);

  useEffect(() => {
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        fecha: selected.toISOString().split("T")[0],
      }));
    }
  }, [selected]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMensajeEstado({ tipo: '', texto: '' });
    crearHorario(formData);
  };

  const handleCancel = () => {
    navigate('/horario');
  };


 const crearHorario = async (data) => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        setMensajeEstado({ 
          tipo: 'success', 
          texto: 'Horario creado exitosamente' 
        });
        setFormData({
          estado: "libre",
          fecha: new Date().toISOString().split("T")[0],
          hora_inicio: "",
          hora_fin: "",
          profesionales_id: "",
          modalidad_id: "",
          sede_id: "",
        });
        setSelected(new Date());
      } else {
        const errorData = await res.json();
        setMensajeEstado({ 
          tipo: 'error', 
          texto: errorData.message || 'Error al crear el horario' 
        });
      }
    } catch (error) {
      setMensajeEstado({ 
        tipo: 'error', 
        texto: 'Error de conexión. Intente nuevamente.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F4F7] dark:bg-black">
      {/* Header con Breadcrumb */}
      <div className="bg-white dark:bg-[#1c1d1e] border-b dark:border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-4">
              <li>
                <button
                 onClick={() => navigate('/horario')}
                  className="text-gray-500 dark:text-white hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Horarios
                </button>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="flex-shrink-0 h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="ml-4 text-sm font-medium text-gray-500 dark:text-white">Crear Horario</span>
                </div>
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-[#1c1d1e] rounded-xl shadow-lg border dark:border-white/20">
          {/* Header del Formulario */}
          <div className="px-6 py-4 border-b dark:bg-[#1c1d1e] ">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Crear Horario</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Establece un nuevo horario disponible para atención médica
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Mensaje de validación */}
            {mensajeEstado.tipo && (
              <div className={`p-4 rounded-lg border ${
                mensajeEstado.tipo === 'success' 
                  ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' 
                  : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400'
              }`}>
                <div className="flex items-center">
                  {mensajeEstado.tipo === 'success' ? (
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  )}
                  <span className="font-medium">{mensajeEstado.texto}</span>
                </div>
              </div>
            )}

            {/* Configuración del Horario */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-black dark:text-white border-b dark:border-gray-700 pb-2">
                CONFIGURACIÓN DEL HORARIO
              </h3>
              
              {/* Fila de 3 columnas */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profesional */}
                <div>
      
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Profesional *
                  </label>
                  <select
                    className="w-full px-4 py-3 text-black border rounded-lg dark:bg-[#1c1d1e] dark:text-white border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                    name="profesionales_id"
                    value={formData.profesionales_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="" >Seleccione</option>
                    {profesionales.map((pro) => (
                      <option key={pro.id} value={pro.id}>
                        {pro.nombre} {pro.apellido}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Modalidad */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Modalidad *
                  </label>
                  <select
                    className="w-full px-4 py-3 text-black border  rounded-lg dark:bg-[#1c1d1e] dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                    name="modalidad_id"
                    value={formData.modalidad_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccione</option>
                    {modalidades.map((mod) => (
                      <option key={mod.id} value={mod.id}>
                        {mod.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sede */}
                <div>
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Sede *
                  </label>
                  <select
                    className="w-full px-4 py-3 text-black border rounded-lg dark:bg-[#1c1d1e] dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                    name="sede_id"
                    value={formData.sede_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccione una sede</option>
                    {sedes.map((sede) => (
                      <option key={sede.id} value={sede.id}>
                        {sede.nombre} - {sede.ciudad}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fecha y Hora en la misma fila */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Fecha */}
                <div className="" >
                  <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                    Asignar Fecha *
                  </label>
                  <div className="bg-gray-50  dark:bg-[#1c1d1e] p-4 text-black rounded-lg border dark:text-white  dark:border-white/20 grid place-items-center">
                    <DayPicker
                      mode="single"
                      selected={selected}
                      onSelect={setSelected}
                      className="mx-auto"
                    />
                  </div>
                </div>

                {/* Hora Inicio / Fin */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                      Hora Inicio *
                    </label>
                    <input
                      type="time"
                      name="hora_inicio"
                      value={formData.hora_inicio}
                      onChange={handleChange}
                      className="w-full px-4 py-3 text-black border rounded-lg border-gray-300 dark:border-gray-600 dark:bg-[#1c1d1e] dark:text-gray-100 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black dark:text-gray-300 mb-2">
                      Hora Fin *
                    </label>
                    <input
                      type="time"
                      name="hora_fin"
                      value={formData.hora_fin}
                      onChange={handleChange}
                      className="w-full px-4 py-3 text-black border rounded-lg border-gray-300 dark:border-gray-600 dark:bg-[#1c1d1e] dark:text-gray-100 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t dark:border-gray-700">
              <button
                type="button"
                onClick={handleCancel}
                className="w-full sm:w-auto px-6 py-3 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full sm:w-auto px-6 py-3 rounded-lg font-medium shadow-lg transition-all ${
                  isLoading 
                    ? 'bg-gray-400 dark:bg-gray-600 text-gray-200 cursor-not-allowed' 
                    : 'bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 hover:shadow-xl'
                }`}
              >
                {isLoading ? 'Creando...' : 'Establecer Horario'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CrearHorario;
