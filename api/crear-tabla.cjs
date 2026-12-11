// Crea la tabla "productos" y mete los que están en productos.json (npm run db:setup)
// Se puede correr varias veces: los que ya existen no se repiten
const fs = require("fs");
const path = require("path");
const { crearPool } = require("./db.cjs");
const productos = require("./productos.json");

async function crearTabla(consultar) {
  await consultar(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
  for (const p of productos) {
    await consultar(
      `INSERT INTO productos (categoria, nombre, descripcion, imagen, calificacion, etiqueta, etiqueta_clase)
       VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (nombre) DO NOTHING`,
      [p.categoria, p.nombre, p.descripcion, p.imagen, p.calificacion, p.etiqueta, p.etiqueta_clase],
    );
  }
}

module.exports = { crearTabla };

if (require.main === module) {
  (async () => {
    const pool = crearPool();
    try {
      await crearTabla((sql, valores) => pool.query(sql, valores));
      const { rows } = await pool.query("SELECT COUNT(*)::int AS total FROM productos");
      console.log(`Tabla lista: ${rows[0].total} productos en la base de datos`);
    } finally {
      await pool.end();
    }
  })().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
