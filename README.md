# Wordlen't

Clon de Wordle desarrollado para el bootcamp de Programando Paraguay.

Es un juego estático: no hace falta instalar nada. Se adivina una palabra de 5 letras en 6 intentos. Las tildes y la eñe se pliegan a la letra base: `limón` se juega como LIMON y `niño` como NINO.

## Cómo abrirlo

1. Descargá o cloná este repositorio.
2. Abrí `index.html` en el navegador. Hace falta conexión para consultar el diccionario.

También se puede servir la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server
```

Después entrá a `http://localhost:8000`.

## Demo

La versión publicada está en GitHub Pages: [https://sebasgfb.github.io/wordlent/](https://sebasgfb.github.io/wordlent/)

## Diccionario

La palabra secreta y los intentos se comprueban con la [RAE API](https://rae-api.com), una API no oficial del diccionario de la Real Academia Española.

- La palabra secreta sale de `GET https://rae-api.com/api/lemario/random?length=5&difficulty=easy`.
- Cada intento se pliega y se consulta en `GET https://rae-api.com/api/lemario/exists`. Esa consulta ignora las tildes. Como la eñe es una letra propia, también se pregunta por las grafías con ñ de la misma palabra plegada.

No se usa la API de palabras aleatorias de Heroku.

Si la API no responde, tarda en fallar o llega a su límite, el juego muestra un mensaje claro. No elige una palabra local y no da por válido un intento que no se pudo comprobar.

## Cómo se juega

- Escribí un intento de 5 letras y envialo con el botón, con Enter o con el teclado en pantalla.
- Un intento que no es una palabra real, o que no tiene 5 letras, no gasta intento.
- Verde: la letra está en esa posición. Amarillo: la letra está en la palabra, en otra posición. Gris: la letra no está, o ya se contaron todas sus apariciones.
- Si ganás, se muestra la fila ganadora. Si se acaban los intentos, se revela la palabra.
