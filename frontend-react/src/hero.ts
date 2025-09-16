import { heroui } from "@heroui/react";

export default heroui({
    theme: {
        extend: {
            colors: {
                // Definir colores personalizados para el hover
                hover: {
                    light: "#f0f9ff", // Azul muy claro
                    dark: "#1e3a8a",  // Azul oscuro
                }
            }
        }
    },
    components: {
        Table: {
            defaultProps: {
                classNames: {
                    tr: "hover:bg-hover-light dark:hover:bg-hover-dark transition-colors duration-200",
                }
            }
        }
    }
});