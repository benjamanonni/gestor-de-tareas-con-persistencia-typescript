import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { constructorTarea } from "../dist/Tarea.js";
import { leerTareasDesdeArchivo, guardarTareasEnArchivo } from "../dist/archivo.js";

const created = new Date("2026-01-01T00:00:00Z");
const task = () => new constructorTarea("test-id", "Example task", "", "⭐", "No especificado", created, created, "❗ Pendiente", false);

test("updating the title preserves the original and prototype", () => {
  const original = task();
  const updated = original.setTitulo("Updated", new Date("2026-01-02T00:00:00Z"));
  assert.notEqual(updated, original);
  assert.equal(original.getTitulo(), "Example task");
  assert.equal(updated.getTitulo(), "Updated");
  assert.equal(updated.getId(), original.getId());
  assert.ok(Object.isFrozen(updated));
});

test("JSON round-trip restores task behavior and dates", async t => {
  const dir = await mkdtemp(join(tmpdir(), "task-manager-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "tasks.json");
  assert.deepEqual(await leerTareasDesdeArchivo(file), []);
  await guardarTareasEnArchivo([task()], file);
  const [restored] = await leerTareasDesdeArchivo(file);
  assert.equal(restored.getTitulo(), "Example task");
  assert.equal(restored.getFechaCreacion().toISOString(), created.toISOString());
});

test("corrupt JSON and invalid records are rejected without changing the file", async t => {
  const dir = await mkdtemp(join(tmpdir(), "task-manager-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "tasks.json");
  for (const invalid of ["{", "{}", "[{}]"]) {
    await writeFile(file, invalid);
    await assert.rejects(leerTareasDesdeArchivo(file));
    assert.equal(await readFile(file, "utf8"), invalid);
  }
});
