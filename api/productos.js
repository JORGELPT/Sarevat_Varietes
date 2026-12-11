// Función de Vercel: GET /api/productos devuelve los productos de la base de datos
// En Vercel, DATABASE_URL se configura en Settings > Environment Variables
const { crearPool } = require("./db.cjs");

let pool; // Se reutiliza entre peticiones mientras la función siga activa

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "GET") {
    res.statusCode = 405;
    return res.end('{"error":"Método no permitido"}');
  }

  try {
    if (!pool) {
      pool = crearPool();
      pool.on("error", (error) => console.error(error.message));
    }
    const { rows } = await pool.query(
      `SELECT id, categoria, nombre, descripcion, imagen, calificacion, etiqueta, etiqueta_clase
       FROM productos ORDER BY id`,
    );
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.statusCode = 200;
    res.end(JSON.stringify(rows));
  } catch (error) {
    console.error(error.message);
    res.statusCode = 503;
    res.end('{"error":"Sin base de datos"}');
  }
};
