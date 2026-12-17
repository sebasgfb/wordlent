# Wordlen't

Clon de Wordle desarrollado para el bootcamp de Programando Paraguay.

Es un juego estático: no hace falta instalar nada. Se adivina una palabra de 5 letras, sin tildes ni eñe, en 6 intentos.

## Cómo abrirlo

1. Descargá o cloná este repositorio.
2. Abrí `index.html` en el navegador.

También se puede servir la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server
```

Después entrá a `http://localhost:8000`.

## Demo

La versión publicada está en GitHub Pages: [https://sebasgfb.github.io/wordlent/](https://sebasgfb.github.io/wordlent/)

## Cómo se juega

- Escribí un intento de 5 letras y envialo con el botón, con Enter o con el teclado en pantalla.
- Solo se aceptan palabras de la lista del juego. Una palabra que no está en la lista no gasta intento.
- Verde: la letra está en esa posición. Amarillo: la letra está en la palabra, en otra posición. Gris: la letra no está, o ya se contaron todas sus apariciones.
- Si ganás, se muestra la fila ganadora. Si se acaban los intentos, se revela la palabra.
