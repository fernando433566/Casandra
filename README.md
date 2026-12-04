# Casandra

Panel de control tranquilo para la casa, pensado para una tablet en la pared o en la mesa: **Home Assistant**, agentes de **[pi-web](https://pi-web.dev/)**, modelos en uso en **[OmniRoute](https://www.omniroute.online/)** y el estado del propio servidor. También muestra **Assist** cuando un satélite te escucha y un **tocadiscos** cuando suena **Music Assistant**.

Su estilo es el de una oficina simple dibujada a mano: manchas orgánicas que respiran, una línea que se dibuja haciendo bucles, tipografía manuscrita y paletas que cambian con la hora del día.

- **Sin dependencias:** Node 22 en el servidor y HTML, CSS y JavaScript sin frameworks en el navegador.
- **Imagen multiarquitectura:** `linux/amd64` y `linux/arm64` (Raspberry Pi incluida).
- **App para Android 6+:** pantalla completa, siempre encendida, arranca sola con la tablet y baja el brillo de noche.

## Puesta en marcha

1. Descarga [`docker-compose.yml`](docker-compose.yml).
2. Rellena las direcciones y las claves en su sección `environment`.
3. Arranca:

```bash
chmod 600 docker-compose.yml   # las claves solo las lee tu usuario
docker compose up -d
```

Abre `http://<ip-del-servidor>:8090`. La imagen se descarga de `ghcr.io/fernando433566/casandra`. Para compilarla tú, cambia `image:` por `build: .` en el compose.

Las claves solo existen en tu `docker-compose.yml`: **nunca** van en la imagen ni en el repositorio. `.gitignore` y `.dockerignore` excluyen `.env`, `*.txt` y los compose.

### Claves

| Servicio | Variable | Dónde se crea |
|---|---|---|
| Home Assistant | `HA_TOKEN` | Perfil de usuario → *Seguridad* → *Tokens de acceso de larga duración* |
| OmniRoute | `OMNIROUTE_TOKEN` | *Settings → Access Tokens*, alcance **read** (`oma_live_…`) |
| pi-web | — | No necesita clave |
| Music Assistant | — | Se lee a través de Home Assistant |

Sin clave, cada tarjeta muestra lo que puede y explica qué falta.

### Opciones

| Variable | Para qué |
|---|---|
| `PANEL_OWNER` | Nombre para el saludo ("Buenas tardes, …") |
| `PANEL_USER`, `PANEL_PASSWORD` | Usuario y contraseña opcionales (HTTP Basic), si el panel sale de tu red local |
| `WEATHER_ENTITY` | Entidad del tiempo para la previsión (por defecto, la primera que responda) |
| `*_PUBLIC_URL` | Direcciones que abren los botones "Abrir ↗", si no son las mismas que usa el servidor |
| `TZ` | Zona horaria de los registros y del calendario |

El volumen `/var/run/docker.sock` (solo lectura) permite listar los contenedores en la tarjeta Máquina. Si no lo quieres, quítalo.

## Qué muestra

**Escena principal.** Un saludo que cambia con el momento del día ("¿Café, Alex?", "Por fin es viernes, Alex"…). Debajo, una frase tranquila sobre lo relevante ahora: el tiempo y la previsión, la puesta de sol, el calendario, las listas de tareas, la música o los agentes. La frase reacciona a lo que pasa en casa. La ilustración tiene 105 escenas animadas: rincones de casa (velas, pecera, piano, lavadora…), exterior (molino, bici, caracol, nieve, acampada…) y cielo y mar (faro, velero, globo, aurora, medusas…). Cada arranque, y cada vez que la tablet se enciende, estrena una que no haya salido; cuando salen todas, vuelve a empezar. `?escena=faro` fuerza una.

**Assist.** Funciona con cualquier satélite (`assist_satellite.*`) y con Assist por texto desde la app de HA. Mientras un satélite escucha, la escena se cambia por una onda de sonido que se mueve como si recibiera la voz: al pensar se calma y al responder late. La respuesta aparece bajo el saludo y se va unos segundos después.

**Música.** Si suena un reproductor de Music Assistant, la escena se cambia por un vinilo con la portada del álbum. La aguja avanza del borde al centro según lo que queda de canción. Si hay otra en la cola, el brazo sale, el disco se da la vuelta y el brazo vuelve. Si se para, vuelve la escena normal.

**Tarjetas.**

| Tarjeta | Contenido |
|---|---|
| Hogar | Información de la casa, solo lectura: el tiempo fuera, lecturas por habitación, avisos (aperturas, baterías bajas, problemas), aparatos, quién está y qué hay encendido |
| Modelos | Peticiones, éxito y coste de las últimas 24 h, modelos más usados y proveedores |
| Agentes | Sesiones activas y recientes de pi-web |
| Máquina | CPU, RAM, temperatura, disco y contenedores |

**Colores según la hora.** En ⚙ Ajustes (se guarda en cada tablet) se elige una paleta para el día, otra para la tarde y otra para la noche. Hay 8: Cielo, Atardecer, Rosa, Salvia, Arena, Noche, Océano y Medianoche.
- La tarde y la noche se detectan con el sol de HA o con un sensor de luminosidad de la habitación, con umbrales ajustables.
- La paleta de noche solo se usa con la luz de esa habitación apagada.
- Los colores se funden en 4 s. Entre una paleta fría y una cálida, la transición pasa por un rosa, como el cielo.

## App para tablets Android

`android/` es una app mínima en Java, sin librerías, para Android 6 o superior. Muestra el panel a pantalla completa y con la pantalla siempre encendida. Se abre al encender la tablet (en Android 10+, activa *Usar como pantalla de inicio* en Ajustes), baja el brillo de noche y reintenta sola si el panel no responde.

- **Instalar:** descarga el APK de [Releases](https://github.com/fernando433566/Casandra/releases/latest). La primera vez pide la dirección del panel. En Android 6, actualiza antes *Android System WebView* desde Play Store.
- **Compilar:** `cd android && JAVA_HOME=<android-studio>/jbr ./gradlew assembleRelease`.

## Estructura del código

```
server/                         Node 22, sin dependencias
├─ index.mjs                    servidor HTTP: rutas /api/*, ficheros estáticos, autenticación
├─ config.mjs                   configuración desde las variables de entorno
├─ lib/util.mjs                 peticiones JSON, caché corta, respuestas
├─ live/
│  ├─ ha-live.mjs               WebSocket con HA: satélites, Assist, música, cambios en vivo
│  └─ hub.mjs                   une la conexión con HA y el canal SSE (/api/events)
└─ sources/                     una fuente de datos por servicio
   ├─ homeassistant.mjs         casa, contexto del día (previsión, calendario) y portadas
   ├─ omniroute.mjs · piweb.mjs · system.mjs

public/
├─ index.html · styles.css      estructura y estilos (paletas, escenas, tarjetas)
├─ scenes.css                   movimientos de la biblioteca de escenas
└─ js/
   ├─ main.js                   arranque, carga de datos y tiempo real
   ├─ core.js · state.js        utilidades y estado compartido
   ├─ cards/                    una tarjeta por archivo (home, models, agents, machine)
   ├─ hero.js                   saludo, frases y leyenda de la escena
   ├─ scenes.js · phrases.js    elección de escena y frases (fáciles de ampliar)
   ├─ scenes/                   biblioteca de escenas
   │  ├─ kit.js                 piezas básicas: mancha, trazo con bucles, formas
   │  ├─ props-casa.js · props-fuera.js   objetos con su movimiento
   │  └─ clasicas.js · casa.js · fuera.js · cielo.js   catálogos de escenas
   ├─ assist.js · music.js      onda de escucha y tocadiscos
   └─ theme.js · settings-panel.js   paletas según la hora y panel de ajustes

android/                        app WebView para tablets
```

**Para ampliar:**
- **Nueva escena:** un `scene({...})` más en el catálogo de `public/js/scenes/` que toque, combinando objetos de `props-*.js`. Los movimientos están en `public/scenes.css`.
- **Nuevas frases:** en `public/js/phrases.js`.
- **Nuevo servicio:** un archivo en `server/sources/`, su ruta en `server/index.mjs` y una tarjeta en `public/js/cards/`.

## Desarrollo sin Docker

```bash
HA_URL=http://… HA_TOKEN=… OMNIROUTE_URL=http://… OMNIROUTE_TOKEN=… PIWEB_URL=http://… node server/index.mjs
```

## Créditos

Tipografías [Caveat](https://fonts.google.com/specimen/Caveat) y [Shantell Sans](https://fonts.google.com/specimen/Shantell+Sans) (SIL Open Font License, en `public/fonts`).
