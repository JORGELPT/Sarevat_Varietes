// Conexión a la base de datos. La contraseña está en api/.env, que no se sube a GitHub
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const archivo = path.join(__dirname, ".env");
if (fs.existsSync(archivo)) process.loadEnvFile(archivo);

function crearPool() {
  const url = process.env.DATABASE_URL;
  if (!url || url.includes("TU_CONTRASENA")) {
    throw new Error("Falta la contraseña: escríbela en api/.env (DATABASE_URL)");
  }
  return new Pool({ connectionString: url, connectionTimeoutMillis: 30000 });
}

module.exports = { crearPool };
