// Servidor de Sarevat Varietes: entrega la página y los productos de la base de datos (npm start)
const http = require("http");
const fs = require("fs");
const path = require("path");
const { crearPool } = require("./db.cjs");

const CARPETA = path.join(__dirname, "..", "proyecto"); // Solo se entregan archivos de aquí
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml",
};

function crearServidor(consultar) {
  return http.createServer(async (req, res) => {
    const responder = (codigo, tipo, cuerpo) => {
      res.writeHead(codigo, { "Content-Type": tipo });
      res.end(cuerpo);
    };

    let ruta;
    try {
      ruta = decodeURIComponent(req.url.split("?")[0]);
    } catch {
      return responder(400, "text/plain", "Dirección no válida");
    }
    if (req.method !== "GET") return responder(405, "text/plain", "Método no permitido");

    if (ruta === "/api/productos") {
      try {
        const { rows } = await consultar(
          `SELECT id, categoria, nombre, descripcion, imagen, calificacion, etiqueta, etiqueta_clase
           FROM productos ORDER BY id`,
        );
        return responder(200, "application/json; charset=utf-8", JSON.stringify(rows));
      } catch (error) {
        console.error(error.message);
        return responder(503, "application/json; charset=utf-8", '{"error":"Sin base de datos"}');
      }
    }

    const archivo = path.join(CARPETA, ruta === "/" ? "index.html" : ruta);
    if (!archivo.startsWith(CARPETA + path.sep)) return responder(403, "text/plain", "Prohibido");
    fs.readFile(archivo, (error, contenido) => {
      if (error) return responder(404, "text/plain", "No existe");
      responder(200, TIPOS[path.extname(archivo).toLowerCase()] || "application/octet-stream", contenido);
    });
  });
}

// Vercel necesita que se exporte una función que atienda cada visita
let servidorVercel;
function manejador(req, res) {
  if (!servidorVercel) {
    let pool;
    try {
      pool = crearPool();
      pool.on("error", (error) => console.error(error.message));
    } catch (error) {
      console.error(error.message);
    }
    const consultar = (sql) => (pool ? pool.query(sql) : Promise.reject(new Error("Sin conexión")));
    servidorVercel = crearServidor(consultar);
  }
  servidorVercel.emit("request", req, res);
}
manejador.crearServidor = crearServidor;
module.exports = manejador;

if (require.main === module) {
  let pool;
  try {
    pool = crearPool();
    pool.on("error", (error) => console.error(error.message));
  } catch (error) {
    console.error(error.message);
  }
  const consultar = (sql) => (pool ? pool.query(sql) : Promise.reject(new Error("Sin conexión")));
  const puerto = Number(process.env.PORT) || 4000;
  crearServidor(consultar).listen(puerto, "127.0.0.1", () =>
    console.log(`Sarevat Varietes en http://localhost:${puerto}/productos.html`),
  );
}
