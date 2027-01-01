<div align="center">

```text

                 ANALIZADOR DE AJEDREZ  |  EDICION COMUNITARIA

                              .----.
                            .'      `.
                           /  .--.    \
                          /  /    \    \
                         |  |  _   |    |
                         |  | (_)  |    |
                    _____|  |_____/     |
                 .-'      \             /
               .'          `-.       .-'
              /   .----.      `-----'
             /   /      \      /|
            ;   |        |    / |
            |   |        |   /  |
            ;    \______/   /   |
             \             /    /
              `-._______ .-'  _.'
                   /   /    .'
              ____/___/____/
             /______________\

       ┌──────────────────────────────────────────────────────────┐
       │  ♜  ♞  ♝  ♛  ♚  ♝  ♞  ♜                              │
       │  ♟  ♟  ♟  ♟  ♟  ♟  ♟  ♟                              │
       │  ·  ·  ·  ·  ·  ·  ·  ·                              │
       │  ·  ·  ·  ·  ·  ·  ·  ·                              │
       │  ·  ·  ·  ·  ·  ·  ·  ·                              │
       │  ·  ·  ·  ·  ·  ·  ·  ·                              │
       │  ♙  ♙  ♙  ♙  ♙  ♙  ♙  ♙                              │
       │  ♖  ♘  ♗  ♕  ♔  ♗  ♘  ♖                              │
       └──────────────────────────────────────────────────────────┘

              JUEGA  ·  REVISA  ·  ENTIENDE  ·  MEJORA
```

# Analizador de ajedrez

**Revisa tus partidas gratis con Stockfish, directamente en tu navegador.**

[Cómo empezar](#cómo-empezar) · [Importar una partida](#importar-una-partida) · [Buscar en Chesscom](#buscar-partidas-públicas-de-chesscom) · [Configuración](#personalizar-la-aplicación) · [Idiomas](docs/13-idiomas-y-privacidad.md) · [Publicar](docs/14-publicar-en-internet-paso-a-paso.md) · [Ayuda](docs/06-solucion-de-problemas.md)

</div>

---

## Tu sala de análisis, sin una suscripción adicional

Este proyecto es un analizador de ajedrez web gratuito e independiente. Puedes cargar una partida PGN, recorrer sus movimientos, consultar el análisis de Stockfish y guardar una copia anotada. No necesitas contratar Chess.com Premium para analizar aquí una partida que tengas en formato PGN.

La aplicación incluye el motor Stockfish.js y su WebAssembly dentro de `index.html`. El análisis se calcula en el dispositivo que abre la página: no se envía la partida a un servidor de análisis de este proyecto.

> **Importante:** no es una aplicación oficial de Chess.com, no está patrocinada por Chess.com y no desbloquea funciones privadas de sus cuentas. La búsqueda de usuarios solo muestra partidas públicas disponibles en la API pública de Chess.com. Para una partida privada, exporta tú mismo el PGN y cárgalo aquí.

## Qué puedes hacer

| Función | Para qué sirve |
|---|---|
| Buscar partidas públicas | Escribe un usuario de Chess.com y consulta partidas públicas recientes disponibles. |
| Importar PGN | Pega una partida o abre un archivo `.pgn` de Chess.com u otra plataforma compatible. |
| Analizar con Stockfish | Calcula evaluaciones y variantes en tu propio navegador. |
| Revisar la partida | Avanza, retrocede, salta al principio o al final y observa el tablero. |
| Entender las jugadas | Consulta las etiquetas de clasificación y las explicaciones disponibles. |
| Guardar el análisis | Descarga un PGN anotado para conservarlo o compartirlo. |
| Copiar una posición | Copia la FEN de la posición que estás viendo. |
| Personalizar | Cambia tema, fondo, colores del tablero, estilo de piezas, ayudas y sonidos. |
| Cuenta e historial | Crea una cuenta para conservar tus partidas analizadas en la nube y retomarlas en otros dispositivos. |
| Estadísticas personales | Consulta victorias, derrotas, tablas, jugadas excepcionales, fases y gráficos de evaluación. |
| Instalar | En navegadores compatibles, añade la aplicación al escritorio o pantalla de inicio. |

## Cómo empezar

1. Descarga este ZIP y descomprímelo, o abre la versión publicada en GitHub Pages.
2. Entra en `index.html` si estás probando los archivos localmente mediante un servidor, o abre la URL HTTPS publicada.
3. Elige cómo cargar la partida: busca un usuario público de Chess.com o importa un PGN.
4. Selecciona la partida y pulsa **Empezar revisión**.
5. Recorre los movimientos y consulta la evaluación, las variantes y las explicaciones.

No hace falta instalar Stockfish, npm, extensiones ni programas de ajedrez adicionales.

## Buscar partidas públicas de Chess.com

```text
   USUARIO DE CHESS.COM
   ┌─────────────────────────────────────────────┐
   │  Escribe el nombre público del jugador     │  [Buscar]
   └─────────────────────────────────────────────┘
                         │
                         ▼
              Partidas públicas disponibles
                         │
                         ▼
                Elige una partida
                         │
                         ▼
                 Empezar revisión
```

1. Escribe el nombre de usuario de Chess.com en el campo superior.
2. Pulsa **Buscar**.
3. Escoge una de las partidas que aparezcan.
4. La aplicación carga la partida y prepara sus posiciones para el análisis.

La consulta usa la API pública de Chess.com y depende de que el perfil y las partidas estén disponibles públicamente. Si no aparece una partida, utiliza la importación PGN.

## Importar una partida

Puedes importar partidas aunque no aparezcan en la búsqueda pública.

```text
┌────────────────────── IMPORTAR PARTIDA ──────────────────────┐
│                                                              │
│   [Seleccionar archivo .pgn]                                 │
│                                                              │
│   O pega aquí el contenido PGN:                              │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ [Event "Partida"]                                    │   │
│   │ [White "Blancas"]                                    │   │
│   │ [Black "Negras"]                                     │   │
│   │                                                      │   │
│   │ 1. e4 e5 2. Nf3 Nc6 ...                              │   │
│   └──────────────────────────────────────────────────────┘   │
│                                                              │
│                                      [Analizar partida]      │
└──────────────────────────────────────────────────────────────┘
```

1. Pulsa **Importar PGN**.
2. Selecciona un archivo `.pgn` o pega el texto PGN.
3. Pulsa **Analizar partida**.
4. Cuando se cargue, empieza la revisión.

En [la guía de importación](docs/02-importar-partidas.md) encontrarás más detalles y un PGN de demostración en `examples/partida-demo.pgn`.

## Controles de revisión

| Tecla | Acción |
|---|---|
| `←` | Movimiento anterior |
| `→` | Movimiento siguiente |
| `Home` | Ir al inicio |
| `End` | Ir al final |
| `Espacio` | Reproducir o pausar, cuando la revisión lo permita |

También puedes utilizar los botones de navegación que aparecen junto al tablero. La guía completa está en [Controles y navegación](docs/07-controles-y-navegacion.md).

## Personalizar la aplicación

Abre el botón de configuración **⚙**. Los ajustes se organizan por categorías para que sea fácil encontrar cada opción:

- **Apariencia:** tema de la aplicación y fondo, incluida la posibilidad de elegir una imagen propia.
- **Tablero:** paleta del tablero, estilo de piezas y ayudas visuales como coordenadas o resaltados.
- **Sonido:** activar o desactivar efectos, ajustar el volumen y escuchar una prueba.

El estilo predeterminado es **Neo**, el mismo conjunto de piezas que utiliza el HTML de referencia. Los estilos alternativos están disponibles para quien prefiera otro aspecto. Las piezas Neo se solicitan al CDN de Chess.com, por lo que necesitan conexión para descargarse; consulta [Avisos de terceros](THIRD_PARTY_NOTICES.md).

### Idiomas

La interfaz ofrece 20 opciones de idioma. Por defecto sigue el idioma preferido del navegador; puedes cambiarlo en **⚙ → Apariencia → Idioma**. También existe una sugerencia opcional basada en el país aproximado de tu IP: solo se consulta cuando pulsas el botón y el proveedor externo recibe tu IP pública. La selección manual siempre está disponible. Consulta [Idiomas y privacidad](docs/13-idiomas-y-privacidad.md).

Más información: [Guía de configuración](docs/04-configuracion.md).

## Qué significan las clasificaciones

Las etiquetas ayudan a localizar momentos interesantes, pero no son una sentencia sobre la calidad de una persona ni equivalen exactamente al sistema privado de Chess.com. El proyecto aplica sus propios criterios de análisis con apoyo de Stockfish. Una posición ya perdida y una defensa forzada requieren un tratamiento distinto de una equivocación que podía evitarse.

Consulta [Cómo interpretar el análisis](docs/05-entender-el-analisis.md) para entender las limitaciones y evitar leer una etiqueta sin mirar la posición y la variante.

## Guardar y compartir

Después de cargar una partida:

- **Descargar PGN anotado:** guarda una copia de la partida con la información de análisis que genera la aplicación.
- **Copiar FEN:** copia la posición actual, útil para compartirla o abrirla en otra herramienta compatible.

El PGN original no se modifica en tu archivo local; la descarga crea una nueva copia.

## Cuenta, historial y estadísticas

La aplicación permite analizar sin iniciar sesión. En ese modo, las últimas partidas se guardan en el almacenamiento local de ese navegador. Para sincronizar entre dispositivos, crea una cuenta e inicia sesión.

Cuando el análisis termina, la partida se guarda automáticamente en tu historial: PGN, resultado, color jugado, ritmo, evaluaciones de Stockfish y clasificación de movimientos. Desde **Mi progreso** puedes consultar el resumen, buscar partidas anteriores y abrirlas de nuevo.

Las estadísticas personales incluyen resultados, jugadas brillantes y geniales, errores importantes, actividad reciente, ritmo de juego, fases aproximadas y el gráfico de evaluación de la partida más reciente. Las partidas PGN sin color identificado se pueden completar desde el historial o configurando tu usuario de Chess.com.

**Para el despliegue público:** la sincronización requiere conectar un proyecto Supabase. La aplicación no lleva claves privadas ni un backend compartido dentro del ZIP. Sigue la guía [paso a paso para publicar la web y conectar las cuentas](docs/14-publicar-en-internet-paso-a-paso.md) y ejecuta la migración SQL incluida. Sin esa configuración, el analizador y el historial local siguen funcionando; el inicio de sesión en la nube permanece desactivado.

### Cómo usar tu cuenta

1. Pulsa **Iniciar sesión** y elige **Crear cuenta**.
2. Registra tu correo y contraseña. Si el responsable de la publicación exige confirmación, abre el correo de verificación y confirma la cuenta.
3. Vuelve a la aplicación e inicia sesión. La sesión se conserva al recargar el sitio en ese navegador.
4. Analiza partidas con normalidad: al terminar, se guardarán automáticamente en tu historial.
5. En **Mi progreso** consulta el resumen, entra en **Mis partidas** para abrir análisis anteriores o revisa **Estadísticas** para ver resultados, fases, calidad de movimientos, aperturas, ritmos y evolución de evaluación.
6. Si un PGN no permite reconocer si jugaste con blancas o negras, selecciona tu color en el historial o guarda tu nombre de Chess.com en el perfil.

El botón de cuenta puede seguir mostrando el modo local si quien publica la web aún no ha conectado Supabase. En ese caso podrás analizar y conservar partidas en ese navegador, pero todavía no crear cuentas ni sincronizar entre dispositivos. Si el registro falla por límites de correo, consulta [Solucionar inicio de sesión](docs/15-solucionar-inicio-de-sesion.md): el servicio SMTP integrado de Supabase está pensado para pruebas y tiene límites estrictos.

## ¿Qué pasa con mis datos?

- El análisis de Stockfish se ejecuta en tu navegador; el motor no se ejecuta en un servidor remoto.
- Sin iniciar sesión, las partidas recientes y preferencias se guardan en el almacenamiento local de ese navegador.
- Si el administrador ha conectado Supabase y tú inicias sesión, el PGN y los resultados del análisis se sincronizan con la base de datos de esa instancia para conservar el historial entre dispositivos.
- Al buscar usuarios se consulta la API pública de Chess.com.
- Los perfiles pueden cargar avatares desde dominios de imágenes de Chess.com.
- El administrador de cada publicación es responsable de configurar Supabase, sus políticas de acceso, la política de privacidad y los límites del servicio.

Lee la [nota de privacidad](docs/08-privacidad.md) para conocer los detalles y las conexiones externas.

## Instalar la aplicación

Si el navegador ofrece el botón de instalación, puedes añadirla al escritorio o a la pantalla de inicio. También puedes publicar el repositorio mediante GitHub Pages siguiendo [la guía de publicación](docs/09-publicar-en-github-pages.md).

Para probarla en tu ordenador, utiliza un servidor estático. Por ejemplo, si tienes Python:

```bash
python -m http.server 8000
```

Después abre `http://localhost:8000`. No abras el HTML directamente con `file://`: algunas funciones del navegador, como los Workers y el modo instalable, necesitan un origen HTTP o HTTPS.

## Ayuda y documentación

| Documento | Qué encontrarás |
|---|---|
| [Guía de uso](docs/01-guia-de-uso.md) | Recorrido completo desde abrir la app hasta guardar el análisis. |
| [Importar PGN](docs/02-importar-partidas.md) | Cómo importar partidas y resolver errores de formato. |
| [Configuración](docs/04-configuracion.md) | Temas, fondos, piezas, tablero y audio. |
| [Clasificaciones](docs/05-entender-el-analisis.md) | Cómo leer evaluaciones, variantes y etiquetas. |
| [Solución de problemas](docs/06-solucion-de-problemas.md) | Qué hacer si no carga una partida o el motor. |
| [Controles](docs/07-controles-y-navegacion.md) | Teclas y navegación por la partida. |
| [Privacidad](docs/08-privacidad.md) | Datos locales y servicios externos. |
| [Publicar en GitHub Pages](docs/09-publicar-en-github-pages.md) | Cómo alojar una copia pública del proyecto. |
| [Preguntas frecuentes](docs/10-preguntas-frecuentes.md) | Respuestas rápidas. |
| [Cuenta, historial y nube](docs/12-configurar-cuentas-y-nube.md) | Arquitectura de autenticación e historial. |
| [Idiomas y privacidad](docs/13-idiomas-y-privacidad.md) | Idiomas disponibles, detección del navegador y sugerencia opcional por IP. |
| [Publicar para todo el mundo](docs/14-publicar-en-internet-paso-a-paso.md) | Guía completa de GitHub Pages, Supabase y SMTP. |
| [Solucionar inicio de sesión](docs/15-solucionar-inicio-de-sesion.md) | Diagnóstico de configuración, correo, límites y RLS. |

## Estructura del proyecto

```text
analizador-de-ajedrez/
│
├── index.html                       Aplicación completa + Stockfish integrado
├── README.md                        Presentación y guía rápida para usuarios
├── manifest.webmanifest             Datos para instalar la aplicación
├── sw.js                            Caché y soporte PWA
├── cloud-app.js / cloud-app.css     Cuenta, historial y panel de estadísticas
├── i18n.js                          Idiomas, detección del navegador y sugerencia regional
├── supabase-config.js               Plantilla de configuración pública de Supabase
├── migrations/                      SQL de la tabla y políticas RLS
├── package.json                     Comandos para ejecutar las pruebas
├── CHANGELOG.md                     Historial de versiones
├── SUPPORT.md                       Cómo pedir ayuda
├── SECURITY.md                      Cómo comunicar problemas de seguridad
├── CONTRIBUTING.md                  Guía para contribuir
├── CODE_OF_CONDUCT.md               Normas de convivencia
├── THIRD_PARTY_NOTICES.md           Créditos y licencias de terceros
├── COPYING.Stockfish.txt            Licencia de Stockfish
├── COPYING.Cburnett.txt             Licencia de las piezas alternativas
│
├── icons/                           Iconos de la aplicación
├── pieces/cburnett/                 Recursos del estilo alternativo Cburnett
├── examples/                        Partidas de ejemplo en PGN
├── tests/                           Pruebas automáticas de regresión
├── migrations/                      Esquema de nube y reglas de acceso por usuario
├── docs/                            Manuales detallados para usuarios y administradores
│   ├── 13-idiomas-y-privacidad.md
│   ├── 14-publicar-en-internet-paso-a-paso.md
│   └── 15-solucionar-inicio-de-sesion.md
└── .github/
    ├── ISSUE_TEMPLATE/              Plantillas para incidencias y sugerencias
    └── workflows/                   Comprobaciones automáticas en GitHub
```

## Licencias y proyecto independiente

Stockfish.js se distribuye bajo GPLv3; se incluye `COPYING.Stockfish.txt` y la referencia a su código fuente. El estilo alternativo Cburnett tiene su propio aviso GPL; se incluye `COPYING.Cburnett.txt`. chess.js conserva su aviso BSD dentro del código incrustado. Las piezas Neo se cargan externamente y no se redistribuyen en este repositorio.

Este proyecto no está afiliado, patrocinado ni respaldado por Chess.com. Consulta `THIRD_PARTY_NOTICES.md` antes de redistribuir o modificar recursos de terceros. La publicación del repositorio como público no concede por sí sola derechos adicionales sobre materiales de terceros.

---

<div align="center">

```text
      .----.          ♞  UNA PARTIDA A LA VEZ  ♞
     / .--. \
    | |    | |        JUEGA  >  REVISA  >  APRENDE
    | |____| |
     \      /
      `----'
```

**Analiza más. Aprende de cada partida. No necesitas Chess.com Premium para analizar los PGN que ya tienes.**

El analizador es gratuito. La sincronización entre dispositivos requiere que quien publique la aplicación configure un servicio Supabase; las condiciones y límites de ese proveedor dependen del plan elegido por el administrador.

</div>


## Archivos de sincronización

- `cloud-app.js` y `cloud-app.css`: acceso, historial e informes personales.
- `supabase-config.js`: URL y clave pública del proyecto Supabase (plantilla vacía por defecto).
- `migrations/20270101_create_chess_games.sql`: tabla, índices y políticas RLS.
- `docs/12-configurar-cuentas-y-nube.md`: instrucciones del despliegue con cuentas.
