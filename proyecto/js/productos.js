// Trae los productos de la base de datos y dibuja las tarjetas
// Si no hay servidor o base de datos, se quedan las tarjetas que ya están escritas en la página
(function () {
  function crear(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto; // textContent: el texto nunca se ejecuta como HTML
    return elemento;
  }

  function estrellas(calificacion) {
    const caja = crear("div", "producto-rating");
    for (let i = 1; i <= 5; i++) {
      const clase = calificacion >= i ? "fas fa-star"
        : calificacion >= i - 0.5 ? "fas fa-star-half-alt" : "far fa-star";
      caja.append(crear("i", clase));
    }
    caja.append(crear("span", "", `(${calificacion})`));
    return caja;
  }

  function tarjeta(producto) {
    const item = crear("div", "producto-item");
    if (producto.etiqueta) {
      item.append(crear("div", `producto-badge ${producto.etiqueta_clase || ""}`, producto.etiqueta));
    }

    const imagen = crear("div", "producto-image");
    const img = crear("img");
    img.src = producto.imagen;
    img.alt = producto.nombre;
    const capa = crear("div", "producto-overlay");
    const iconos = crear("div", "overlay-icons");
    ["fa-eye", "fa-heart"].forEach((icono) => {
      const enlace = crear("a", "icon-button");
      enlace.href = "#";
      enlace.append(crear("i", `fas ${icono}`));
      iconos.append(enlace);
    });
    capa.append(iconos);
    imagen.append(img, capa);

    const info = crear("div", "producto-info");
    const boton = crear("a", "producto-button", "Ver Detalles");
    boton.href = "#";
    info.append(
      crear("h3", "", producto.nombre),
      estrellas(producto.calificacion),
      crear("p", "producto-description", producto.descripcion),
      boton,
    );

    item.append(imagen, info);
    return item;
  }

  fetch("/api/productos")
    .then((respuesta) => {
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
      return respuesta.json();
    })
    .then((productos) => {
      document.querySelectorAll(".productos-seccion").forEach((seccion) => {
        const grid = seccion.querySelector(".productos-grid");
        const suyos = productos.filter((p) => p.categoria === seccion.id);
        if (grid && suyos.length > 0) grid.replaceChildren(...suyos.map(tarjeta));
      });
    })
    .catch((error) => console.warn("Se muestran los productos de la página:", error.message));
})();
