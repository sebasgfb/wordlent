# Wordlen't

Clon de Wordle desarrollado para el bootcamp de Programando Paraguay.

Es un juego estático: no hace falta instalar nada. Se adivina una palabra de 5 letras en 6 intentos. Las tildes se pliegan a la vocal base: `limón` se juega como LIMON. La Ñ es una letra propia: se admite, aparece en el teclado y no se pliega a N. `niñez` se juega como NIÑEZ y `niño` mide 4 letras, así que se rechaza por largo.

## Cómo abrirlo

1. Descargá o cloná este repositorio.
2. Serví la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server
```

Después entrá a `http://localhost:8000`. El navegador tiene que poder leer `palabras.txt` y `secretas.txt` del mismo sitio. Abrir `index.html` como archivo local suele bloquear esa lectura.

No hace falta conexión a un diccionario externo. Las listas viajan con el juego.

## Demo

La versión publicada está en GitHub Pages: [https://sebasgfb.github.io/wordlent/](https://sebasgfb.github.io/wordlent/)

## Diccionario

Las palabras viven en dos archivos de texto, una palabra por línea, en mayúsculas. Solo se pliegan las tildes; la Ñ se conserva.

- `palabras.txt` es la lista de intentos aceptados.
- `secretas.txt` es la lista corta de secretas. Son lemas comunes de 5 letras. Cada secreta también está en `palabras.txt`. Una secreta puede llevar Ñ.

Al abrir, el juego baja esas listas, arma un conjunto y elige la secreta en memoria. Cada intento se normaliza igual y se busca en ese conjunto. No se consulta ninguna API.

Las formas salen del diccionario Hunspell de RLA-ES (Recursos Lingüísticos Abiertos del Español), el mismo que usan LibreOffice y otros proyectos libres. Los lemas salen del Lemario general del español de Ismael Olea, publicado en dominio público. La lista corta de secretas se quedó con lemas de uso frecuente.

Atribución:

- RLA-ES, de Santiago Bosio y colaboradores: [https://github.com/sbosio/rla-es](https://github.com/sbosio/rla-es). El diccionario se puede usar bajo GPL-3.0 o posterior, LGPL-3.0 o posterior, o MPL-1.1 o posterior.
- Lemario general del español, de Ismael Olea: [https://github.com/olea/lemarios](https://github.com/olea/lemarios). Dominio público.
- Para elegir lemas frecuentes se usó la lista de frecuencias en español de FrequencyWords, de Hermit Dave, construida con OpenSubtitles 2018: [https://github.com/hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords). Contenido bajo CC BY-SA 4.0.

No se copia el diccionario de la Real Academia Española.

Si las listas no cargan, el juego lo dice y no inventa una palabra.

## Cómo se juega

- El botón `?` de la esquina abre un cartel con las reglas, en ejemplos de colores. Se cierra con Cerrar, con Escape o tocando el fondo.
- Escribí un intento de 5 letras y envialo con el botón, con Enter o con el teclado en pantalla. Ese teclado incluye la Ñ.
- Podés escribir tildes y ñ en el campo. Las tildes se pliegan; la ñ queda como Ñ.
- Un intento que no es una palabra real, o que no tiene 5 letras, no gasta intento.
- Verde: la letra está en esa posición. Amarillo: la letra está en la palabra, en otra posición. Gris: la letra no está, o ya se contaron todas sus apariciones.
- Si ganás o se acaban los intentos, aparece un cartel encima del juego. Si perdiste, el cartel muestra la palabra secreta, incluida la Ñ si la lleva.
- El botón del cartel empieza otra partida. El botón de al lado del campo solo envía el intento. Mientras el cartel está visible, el campo y el teclado quedan apagados.
