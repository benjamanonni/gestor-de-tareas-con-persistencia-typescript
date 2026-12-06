import promptSync from "prompt-sync";
const prompt = promptSync();
import { menuPrincipal } from "./Menus.js";
import type { interfazTarea } from "./Tarea.js";
import { leerTareasDesdeArchivo } from "./archivo.js";





// Necesitamos una función async autoejecutable para poder usar 'await' al inicio,esto es porque no acepta usar await en el archivo superior
(async () => {
    
    // 1. Cargamos las tareas del archivo
    let listaTareas: interfazTarea[] = await leerTareasDesdeArchivo();

    // 2. Iniciamos el menú con las tareas cargadas
    await menuPrincipal(listaTareas);

})().catch((error: unknown) => {
    console.error("No se pudo iniciar o guardar las tareas:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
