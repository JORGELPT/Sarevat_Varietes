CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  categoria TEXT NOT NULL,
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT NOT NULL,
  imagen TEXT NOT NULL,
  calificacion DOUBLE PRECISION NOT NULL CHECK (calificacion BETWEEN 0 AND 5),
  etiqueta TEXT,
  etiqueta_clase TEXT
);
