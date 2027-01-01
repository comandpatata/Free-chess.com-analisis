# Lista de comprobación para una publicación

Antes de publicar una nueva versión en GitHub Pages:

## Aplicación

- [ ] `index.html` abre mediante HTTP o HTTPS.
- [ ] El motor Stockfish termina una búsqueda real en el navegador.
- [ ] Se puede importar `examples/partida-demo.pgn`.
- [ ] La navegación anterior/siguiente y principio/final funciona.
- [ ] El estilo Neo continúa siendo el predeterminado.
- [ ] Los estilos alternativos y los ajustes se conservan al recargar.
- [ ] Se pueden probar los sonidos y ajustar su volumen.
- [ ] Se descarga un PGN anotado y se copia una FEN válida.
- [ ] La vista móvil no presenta desbordamientos.
- [ ] Sin Supabase configurado, el modo local sigue funcionando y el acceso a la nube explica cómo activarlo.
- [ ] Con Supabase de prueba configurado, se puede registrar, confirmar correo, iniciar sesión y recuperar contraseña.
- [ ] La sesión se restaura al recargar la página y se cierra correctamente al salir.
- [ ] Dos cuentas distintas no pueden leer, modificar ni borrar las partidas de la otra.
- [ ] Una partida termina su análisis, se guarda automáticamente y aparece en el historial.
- [ ] El historial se sincroniza al iniciar sesión desde otro navegador.
- [ ] Las estadísticas no cuentan jugadas del rival como jugadas del usuario; las partidas sin color se excluyen de los indicadores personales.

## Repositorio

- [ ] `npm test` termina correctamente.
- [ ] `README.md` y los documentos reflejan las funciones reales.
- [ ] Se conservan `COPYING.Stockfish.txt`, `COPYING.Cburnett.txt` y `THIRD_PARTY_NOTICES.md`.
- [ ] No se han añadido contraseñas, tokens ni datos privados.
- [ ] Si se modificó el shell de la PWA, se actualizó el nombre de caché en `sw.js`.
- [ ] `supabase-config.js` contiene únicamente URL y publishable/anon key, nunca secretos.
- [ ] Se ha probado la URL final publicada en GitHub Pages y configurado su dominio en Supabase Auth.

Esta lista no sustituye una prueba manual en el navegador final. Las pruebas automatizadas no certifican por sí solas el comportamiento de audio, la carga de recursos externos ni la publicación de GitHub Pages.
