# Contribuir

Gracias por querer mejorar el analizador. La prioridad es conservar una aplicación sencilla de alojar y que siga funcionando como página estática.

## Antes de cambiar código

- Mantén `index.html` como punto de entrada para GitHub Pages.
- No introduzcas dependencias de servidor, claves privadas ni tokens.
- No cambies Stockfish, su WASM ni el protocolo UCI sin pruebas reales en navegador.
- Conserva el estilo Neo predeterminado y no añadas un selector manual de color de acento.
- No alteres las piezas, el tablero o la interfaz sin que el cambio esté claramente solicitado.
- Conserva avisos y licencias de terceros.
- Para cambios de clasificación, incluye casos de posiciones forzadas, material perdido y mate.

## Preparar el entorno

Se necesita Node.js 18 o posterior únicamente para ejecutar las pruebas. La aplicación en sí no requiere npm ni proceso de compilación.

```bash
npm test
```

También puedes ejecutar las pruebas por separado:

```bash
npm run test:pieces
npm run test:mate
npm run test:settings
```

## Probar la aplicación

Sirve la carpeta como sitio estático, por ejemplo:

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`, importa `examples/partida-demo.pgn` y comprueba el análisis, navegación, ajustes, piezas y audio en el navegador.

## Pull requests

Explica el problema que resuelve el cambio, qué archivos toca, cómo se ha probado y si afecta a la experiencia del usuario. No incluyas PGN privados ni datos personales.
