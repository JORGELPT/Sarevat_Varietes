-- En Neon la tabla va en public. Filess no deja usar public, así que ahí se crea un esquema con el nombre del usuario
DO $$ BEGIN
  IF NOT has_schema_privilege('public', 'CREATE') THEN
    CREATE SCHEMA IF NOT EXISTS AUTHORIZATION CURRENT_USER;
  END IF;
END $$;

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
