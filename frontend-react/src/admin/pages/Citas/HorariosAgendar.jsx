import React from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useAgendar } from "../../hooks/useAgendar";

export const HorariosAgendar = ({ horarios, infoFormulario, currentPage, setCurrentPage }) => {
  const { agendarCita } = useAgendar(infoFormulario);

  const rowsPerPage = 5;
  const totalPages = Math.ceil(horarios.length / rowsPerPage);

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentHorarios = horarios.slice(startIndex, endIndex);

  const goToPage = (page) => setCurrentPage(page);
  const goToPreviousPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
  const goToNextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);

  return (
    <div className="flex-1 border rounded p-4 border p-2 border-white/10">
      <h2 className="text-center font-semibold mb-2 border p-2 border-white/10">
        Horarios disponibles
      </h2>
      <table className="w-full border border-white/10">
        <thead>
          <tr>
            <th className="border p-2 border-blue-500">Fecha</th>
            <th className="border p-2 border-blue-500">Hora Inicio</th>
            <th className="border p-2 border-blue-500">Hora Fin</th>
            <th className="border p-2 border-blue-500">Profesional</th>
            <th className="border p-2 border-blue-500">Estado</th>
            <th className="border p-2 border-blue-500">Acción</th>
          </tr>
        </thead>
        <tbody>
          {currentHorarios.length === 0 ? (
            <tr>
              <td colSpan="6" className="border text-center p-4 border-blue-500">
                No hay horarios disponibles
              </td>
            </tr>
          ) : (
            currentHorarios.map((h) => (
              <tr key={h.id}>
                <td className="border p-2 border-blue-500">{h.fecha}</td>
                <td className="border p-2 border-blue-500">{h.hora_inicio}</td>
                <td className="border p-2 border-blue-500">{h.hora_fin}</td>
                <td className="border p-2 border-blue-500">{h.profesional_nombre}</td>
                <td className="border p-2 border-blue-500">{h.estado}</td>
                <td className="border p-2 border-blue-500">
                  <button
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    onClick={() => agendarCita(h)}
                  >
                    Agendar
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {horarios.length > rowsPerPage && (
        <div className="flex items-center justify-between mt-4 px-2">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Mostrando {startIndex + 1}-{Math.min(endIndex, horarios.length)} de {horarios.length} horarios
          </div>

          <div className="flex items-center gap-2">
            <button onClick={goToPreviousPage} disabled={currentPage === 1}>
              <LuChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`px-3 py-1 rounded border text-sm ${
                    currentPage === page ? "bg-blue-600 text-white border-blue-600" : "border-gray-300"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button onClick={goToNextPage} disabled={currentPage === totalPages}>
              <LuChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
