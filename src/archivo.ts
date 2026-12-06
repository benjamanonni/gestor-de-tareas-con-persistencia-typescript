import { promises as fs } from "node:fs";
import { constructorTarea, type interfazTarea } from "./Tarea.js";

const RUTA_ARCHIVO = "./src/archivo.json";
const dificultades = ["⭐", "⭐⭐", "⭐⭐⭐"];
const estados = ["❗ Pendiente", "🛠 En curso", "✔ Terminada", "❌ Cancelada"];

function reconstruirTarea(t: any, index: number): interfazTarea {
    if (!t || typeof t !== "object" ||
        typeof t.id !== "string" || !t.id ||
        typeof t.titulo !== "string" || !t.titulo.length || t.titulo.length >= 100 ||
        typeof t.descripcion !== "string" || t.descripcion.length > 200 ||
        !dificultades.includes(t.dificultad) || !estados.includes(t.estado) ||
        typeof t.vencimiento !== "string" ||
        (t.vencimiento !== "No especificado" && !/^\d{2}\/\d{2}\/\d{4}$/.test(t.vencimiento)) ||
        typeof t.eliminado !== "boolean" ||
        typeof t.fechaCreacion !== "string" || !Number.isFinite(Date.parse(t.fechaCreacion)) ||
        typeof t.ultimaModificacion !== "string" || !Number.isFinite(Date.parse(t.ultimaModificacion))) {
        throw new Error("Registro de tarea inválido en posición " + index);
    }
    const tarea: interfazTarea = new (constructorTarea as any)(
        t.id, t.titulo, t.descripcion, t.dificultad, t.vencimiento,
        new Date(t.fechaCreacion), new Date(t.ultimaModificacion), t.estado, t.eliminado
    );
    Object.freeze(tarea);
    return tarea;
}

export async function leerTareasDesdeArchivo(ruta = RUTA_ARCHIVO): Promise<interfazTarea[]> {
    let texto: string;
    try {
        texto = await fs.readFile(ruta, "utf8");
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
        throw error;
    }
    const datos: unknown = JSON.parse(texto);
    if (!Array.isArray(datos)) throw new Error("El archivo debe contener un arreglo de tareas");
    // Fallar antes de abrir el menú evita sobrescribir datos corruptos o incompletos.
    return datos.map(reconstruirTarea);
}

export async function guardarTareasEnArchivo(tareas: interfazTarea[], ruta = RUTA_ARCHIVO): Promise<void> {
    const tareasPlanas = tareas.map(t => ({
        id: t.id,
        titulo: t.titulo,
        descripcion: t.descripcion,
        dificultad: t.dificultad,
        vencimiento: t.vencimiento,
        fechaCreacion: t.fechaCreacion,
        ultimaModificacion: t.ultimaModificacion,
        estado: t.estado,
        eliminado: t.eliminado
    }));
    await fs.writeFile(ruta, JSON.stringify(tareasPlanas, null, 2), "utf8");
}
