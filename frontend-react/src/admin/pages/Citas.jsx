import { useState } from "react";
import { Tabs } from "@chakra-ui/react";
import { LuFolder, LuUser } from "react-icons/lu";
import * as config_tabla_citas from "../config/config_tabla_citas";
import Tabla from "../components/Tabla";
import AppNavbar from "../components/AppNavbar";
import { eliminarCita } from "../services/citaServices";
import { FormGetHorarios } from "./Citas/FormGetHorarios";
import { useGetHorarios } from "../hooks/useGetHorarios";
import { HorariosAgendar } from "./Citas/HorariosAgendar";

const url = "http://localhost:5000/citas";

function Citas() {
  const [horarios, setHorarios] = useState([]);
  const { buscarHorarios } = useGetHorarios();
  const [infoFormulario, setInfoFormulario] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  const handleBuscarHorarios = async (filtros) => {
    const data = await buscarHorarios(filtros);
    setHorarios(data);
    setCurrentPage(1); // 👈 reseteamos aquí
  };

  const handleIformacionFormulario = (info) => {
    console.log(info);
    setInfoFormulario(info);
  };

  const eliminarCitas = async (id) => {
    eliminarCita(id);
  };

  return (
    <div className="min-h-screen bg-[#F2F4F7] text-black  dark:bg-black flex flex-col">

      <AppNavbar />
      <div className="flex-1 px-8  py-6">
        <div className="flex light:bg-white rounded-lg m-5 bg-white dark:bg-[#1c1d1e] text-black dark:text-white  shadow-md overflow-hidden w-full p-6 flex-col">
          <Tabs.Root defaultValue="members">
            <Tabs.List>
              <Tabs.Trigger value="members">
                <LuUser />
                Agendar cita
              </Tabs.Trigger>
              <Tabs.Trigger value="projects">
                <LuFolder />
                Citas
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="members">
              <div className="flex gap-8 w-full">
                {/* FORMULARIO IZQUIERDA */}
                <div className="flex flex-col gap-4 w-1/3">
                  <FormGetHorarios
                    onBuscar={handleBuscarHorarios}
                    onInfo={handleIformacionFormulario}
                  />
                </div>
                {/* TABLA DERECHA */}

                <HorariosAgendar
                  horarios={horarios}
                  infoFormulario={infoFormulario}
                  currentPage={currentPage} // 👈 pasamos estado
                  setCurrentPage={setCurrentPage} // 👈 pasamos función
                />
              </div>
            </Tabs.Content>
            <Tabs.Content value="projects">
              <Tabla
                conf_tabla={config_tabla_citas}
                url_api={url}
                onEdit={(fila) => {
                  console.log("Datos de fila al editar:", fila);
                }}
                onDelete={(fila) => {
                  if (confirm(`¿Estás seguro de eliminar a la ${fila.id}  ?`)) {
                    eliminarCitas(fila.id).then(() => window.location.reload());
                  }
                }}
                context="citas"
              />
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </div>
  
  );
}

export default Citas;
