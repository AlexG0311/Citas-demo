// src/services/citasService.js
const BASE_URL = "http://localhost:5000";

export const getServicios = async () => {
  const res = await fetch(`${BASE_URL}/servicios`);
  return await res.json();
};

export const getModalidades = async () => {
  const res = await fetch(`${BASE_URL}/modalidad`);
  return await res.json();
};

export const getHorarios = async (servicioId, modalidadId, profesionalId, fecha = "") => {
  let url = `${BASE_URL}/horarios-disponibles?servicio_id=${servicioId}&modalidad_id=${modalidadId}&profesional_id=${profesionalId}`;
  if (fecha) url += `&fecha=${fecha}`;
  const res = await fetch(url);
  return await res.json();
};

export const getClientePorDocumento = async (documento) => {
  const res = await fetch(`${BASE_URL}/clientes/cedula/${documento}`);
  return await res.json();
};

export const crearCita = async (cita) => {
  const res = await fetch(`${BASE_URL}/citas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cita),
  });
  if (!res.ok) throw new Error("Error al agendar cita");
  return await res.json();
};

export const eliminarCita = async (id) => {
  const res = await fetch(`${BASE_URL}/citas/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar cita");
};
