import AppNavbar from "../components/AppNavbar";
import Tabla from "../components/Tabla";
import * as config_tabla_horario from "../config/config_tabla_horario";
import { Button } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const url = "http://localhost:5000/horario";

export default function Horario() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F2F4F7] text-black dark:text-white dark:bg-black flex flex-col">
      <AppNavbar />

      <div className="flex-1 px-8 py-6 m-5 ">
        <div className="flex bg-white rounded-lg shadow-md overflow-hidden  dark:bg-[#1c1d1e]  p-5">
          <div className="w-full">
            <div className="overflow-x-auto">
              <Button
                onClick={() => {
                  navigate("/horario/crear");
                }}
                colorScheme="blue"
                className="bg-green-600 text-white px-4 ml-4 mb-2 py-2 rounded hover:bg-green-700"
              >
                Crear un Horario
              </Button>
              <Tabla
                conf_tabla={config_tabla_horario}
                url_api={url}
                onEdit={(fila) => {
                  console.log("Datos de fila al editar:", fila); //{ conseguimos los datos de la tabla }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
