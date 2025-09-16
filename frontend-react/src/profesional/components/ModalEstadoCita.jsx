import { useState, useEffect} from "react";

export default function ModalEstadoCita({ isOpen, onClose, onSubmit, datosIniciales }) {
  const [estado, setEstado] = useState("");

  useEffect(() => {
    if (datosIniciales) {
      setEstado(datosIniciales.status); // Estado inicial
    }
  }, [datosIniciales]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(estado); // Solo enviamos el estado
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-900 text-black dark:text-white rounded-lg p-6 w-96 shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Cambiar Estado de Cita</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block mb-1 font-medium">Estado de la cita:</label>
            <select
              className="w-full p-2 rounded border dark:border-gray-700 bg-white dark:bg-gray-800 text-black dark:text-white"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            >
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
              <option value="cancelada">Cancelada</option>
              <option value="reprogramada">Reprogramada</option>
              <option value="finalizada">Finalizada</option>
              <option value="no_asistió">No asistió</option>
              <option value="en_proceso">En proceso</option>
            </select>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-400 hover:bg-gray-500 text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

