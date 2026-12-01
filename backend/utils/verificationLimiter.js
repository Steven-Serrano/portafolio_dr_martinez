"use strict";

const intentos = new Map();

function permitirIntento(clave, maximo, ventanaMs) {
    const ahora = Date.now();

    // Eliminar registros cuya ventana ya terminó.
    for (const [llave, registro] of intentos.entries()) {
        if (ahora - registro.inicio >= registro.ventanaMs) {
            intentos.delete(llave);
        }
    }

    let registro = intentos.get(clave);

    if (!registro || ahora - registro.inicio >= ventanaMs) {
        registro = {
            inicio: ahora,
            cantidad: 0,
            ventanaMs
        };
    }

    if (registro.cantidad >= maximo) {
        intentos.set(clave, registro);
        return false;
    }

    registro.cantidad += 1;
    intentos.set(clave, registro);

    return true;
}

function reiniciarIntentos(clave) {
    intentos.delete(clave);
}

module.exports = {
    permitirIntento,
    reiniciarIntentos
};
