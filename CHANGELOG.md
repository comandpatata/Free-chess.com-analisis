# Historial de cambios

Los cambios de la aplicación se registran aquí para que quienes la usan puedan identificar qué ha cambiado entre entregas.

## 1.1.0 — Cuenta, historial y estadísticas

- Inicio de sesión, registro y recuperación de contraseña mediante Supabase Auth opcional.
- Sesión persistente en el navegador y sincronización privada de partidas.
- Historial automático local y en la nube, con búsqueda, reapertura y eliminación.
- Panel de estadísticas de resultados, clasificaciones, fases, actividad, ritmos y evolución de evaluación.
- Migración SQL con Row Level Security y guía de configuración para quien publica la aplicación.
- Modo local completamente disponible cuando Supabase no se configura.

## 1.0.0 — Paquete comunitario inicial

- Aplicación estática preparada para GitHub Pages.
- Motor Stockfish.js integrado en la página.
- Búsqueda de partidas públicas de Chess.com.
- Importación y exportación PGN, y copia de FEN.
- Personalización de tema, fondo, tablero, piezas y sonidos.
- Preferencias locales y soporte PWA.
- Documentación de usuario, pruebas de regresión y avisos de terceros.


## 1.2.0 · Publicación y accesibilidad internacional

- Selector de idioma en Ajustes con 20 opciones, detección inicial por idioma del navegador y preferencia manual persistente.
- Sugerencia opcional de idioma por país mediante IP, iniciada solo al pulsar el botón y con explicación de privacidad.
- Soporte de dirección RTL para árabe, manteniendo el tablero en orientación LTR.
- Mejor diagnóstico de configuración de Supabase y mensajes explícitos para correo no autorizado, confirmación pendiente y límites de envío.
- Alternativa de CDN oficial para cargar Supabase JS si falla el primer CDN.
- Caché PWA actualizada; `supabase-config.js` se consulta sin reutilizar configuración obsoleta.
- Guías nuevas de publicación pública, idiomas y solución de problemas de inicio de sesión.
