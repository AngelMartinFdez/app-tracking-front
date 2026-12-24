# FRONT-DESPLIEGUE.md

Documento de traspaso para preparar el **front (Angular + Capacitor)** de la app de carreras de modo que el **APK de Android funcione contra el back desplegado en internet**, sin depender del PC del usuario.

Es el complemento de `DESPLIEGUE.md`, que cubre el back y la base de datos.

## Cómo debe usar este documento quien lo lea

1. Léelo entero antes de proponer nada.
2. Trabaja **paso a paso** siguiendo el checklist. No pases de fase sin la comprobación indicada.
3. **Verifica en la documentación oficial** versiones, nombres de ajustes y rutas de salida de Angular y Capacitor. Cambian con frecuencia y este documento puede estar desactualizado.
4. Si el usuario pega un error, pide el mensaje completo y la fase en la que está.
5. El usuario **sabe Java y Spring Boot; de front sabe poco** (ha tocado algo de Angular). Explica de forma breve y concreta, y da los comandos exactos.
6. Responde en español.
7. Cuando algo implique endpoints nuevos o modificados, **da siempre el contrato completo**. El usuario lo ha pedido expresamente.
8. **No des por buenos los contratos de este documento ni de otros:** pide los DTOs o el código real si hay dudas.

## Contexto

App personal para registrar carreras (correr): circuitos, carreras, perfil, calendario de inicio y feedback. Un solo usuario, sin login ni seguridad (decisión consciente del usuario: no la compartirá con nadie).

- **Front:** Angular con componentes standalone, formularios reactivos, servicios con `HttpClient` y señales. Sin librerías de estado. Diseño móvil primero.
- **Empaquetado:** APK de depuración de Android con **Capacitor**. El APK lleva el front dentro; no se aloja en ningún servidor.
- **Back:** en Render (plan gratuito, Docker), con la base de datos en Neon. Su URL pública será del tipo `https://<servicio>.onrender.com`.
- **Estado actual:** el front funciona en local contra el back local mediante el proxy de Angular (`/api`).

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Distribución | Solo APK de depuración instalado a mano en el móvil del usuario |
| Hosting del front | Ninguno (no hace falta) |
| Seguridad | Ninguna: sin clave de API, sin cabeceras especiales |
| Back | HTTPS, en Render gratuito, con **arranque en frío** de hasta 1 o 2 minutos |
| Móvil | Se asume Android (el APK no sirve en iPhone; confirmar con el usuario) |

## Lo que implica el arranque en frío para el front

El back gratuito de Render se apaga tras unos 15 minutos sin tráfico, y al despertar tarda hasta un minuto o más (Render arrancando, Spring Boot arrancando y la base de datos de Neon despertando). Por tanto la primera petición del día es lenta, y **la interfaz debe asumirlo como algo normal**, no como un error.

## Herramientas necesarias

- **Node.js LTS** y el **CLI de Angular**. Comprobar en la documentación de Angular qué versiones de Node admite la versión instalada.
- **Capacitor:** `@capacitor/core`, `@capacitor/cli` y `@capacitor/android`, como dependencias del proyecto.
- **Android Studio** con una plataforma de Android descargada desde el SDK Manager. Es la descarga más pesada (10 GB o más de disco).
- **JDK para Gradle:** usar el **JDK incluido en Android Studio** (*Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK*). El usuario tiene JDK 25 para el back y Gradle suele ir por detrás en versiones de Java soportadas. No depender del `JAVA_HOME` del sistema.
- **Móvil Android** con opciones de desarrollador y **depuración USB** activadas, o con permiso para instalar apps de orígenes desconocidos.

## Contrato que usa el front para despertar el back

`GET /actuator/health` (sin autenticación; **cuelga de la raíz del back, no de `/api`**)

- `200 OK`: `{ "status": "UP" }`
- `503`: `{ "status": "DOWN" }`

El resto de contratos está en `CONTRATOS-API.md` y no cambia. Al no haber seguridad no existen respuestas `401`.

## Cambios necesarios en el código del front

### 1. Entornos con la URL del back

- Dos configuraciones: **desarrollo** y **producción**.
- Desarrollo: la API es `/api`, atendida por el proxy de Angular hacia el back local.
- Producción: la URL **completa** del back más `/api` (por ejemplo `https://<servicio>.onrender.com/api`).
- Guardar por separado la **URL base** del back (sin `/api`), porque el endpoint de salud cuelga de la raíz.
- Los servicios leen estas URLs del entorno. **Nunca escribirlas a mano en el código.**
- Dentro del APK no existe el proxy de Angular: una ruta relativa como `/api` no funciona.

### 2. Despertar el back al abrir la app

- Al arrancar la aplicación, llamar a `/actuator/health`.
- Mientras no responda, mostrar un mensaje claro: "Despertando el servidor, puede tardar un minuto…".
- Al recibir `UP`, ocultarlo y cargar los datos de la pantalla.
- Si pasa un tiempo razonable sin respuesta, ofrecer **reintentar**.

### 3. Tiempos de espera

- *Timeout* largo en las peticiones HTTP (del orden de 90 segundos), para que no fallen antes de que el back termine de arrancar.

### 4. Errores y estados de carga

- Un fallo de red o de timeout no debe mostrarse como un fallo de la app: mensaje comprensible y botón de reintentar.
- Mostrar **estado de carga** en cada pantalla (inicio, calendario, listas, formularios al enviar), porque con el arranque en frío se verán con frecuencia.
- Evitar el doble envío: desactivar el botón de guardar mientras se espera la respuesta, para no crear carreras duplicadas.

### 5. Feedback pendiente de enviar (si la funcionalidad de feedback ya existe)

- El caso típico de un bug es que el back falle. Guardar el borrador en el móvil y reintentar al volver la conexión, avisando de que está pendiente. En Android conviene usar el almacenamiento de Capacitor, más fiable que el del navegador.

## Configuración de Capacitor

- `npx cap init`: pedirá nombre de la app y un identificador tipo `com.nombre.runlog`.
- `webDir`: debe apuntar a la carpeta que genera `ng build`. En versiones recientes de Angular suele ser `dist/<proyecto>/browser`. **Comprobarlo mirando la carpeta real.**
- Si en pruebas locales se activó el modo **cleartext** (HTTP sin cifrar), **quitarlo**: con el back en HTTPS ya no hace falta.
- **Origen de la app para CORS:** las peticiones del APK salen con un origen propio de Capacitor. En versiones recientes de Android suele ser `https://localhost` y en versiones antiguas `http://localhost`. **Verificar cuál usa la versión instalada** y comunicárselo al back, que debe incluirlo en la variable `CORS_ORIGINS`.

## Flujo para cada versión del APK

1. `ng build` (con la configuración de producción).
2. `npx cap sync android`.
3. Compilar: en Android Studio (*Build → Build Bundle(s) / APK(s) → Build APK(s)*) o con `./gradlew assembleDebug` dentro de la carpeta `android/`.
4. El archivo resultante es `app-debug.apk`, en `android/app/build/outputs/apk/debug/`.
5. Instalar en el móvil: por USB con `adb install -r app-debug.apk` o *Run* desde Android Studio; o copiar el archivo al móvil y permitir orígenes desconocidos.

Conviene encadenar los pasos 1 y 2 en un script de `package.json`, porque se repiten en cada cambio. **El APK lleva una copia del front: no se actualiza solo.**

## Checklist de trabajo

Marcar cada paso solo cuando se cumpla su comprobación.

### Fase A: herramientas

- [ ] **A1.** Node y CLI de Angular instalados. *Comprobación:* `node -v` y `ng version`.
- [ ] **A2.** Android Studio instalado y SDK Platform descargada. *Comprobación:* el SDK Manager muestra una plataforma instalada.
- [ ] **A3.** Gradle configurado con el JDK incluido en Android Studio.
- [ ] **A4.** Móvil con depuración USB. *Comprobación:* `adb devices` lista el dispositivo (con el móvil conectado).

### Fase B: código del front

- [ ] **B5.** Entornos de desarrollo y producción con la URL de la API y la URL base del back.
- [ ] **B6.** Llamada de "despertar" a `/actuator/health` y mensaje de espera.
- [ ] **B7.** *Timeout* largo y mensajes de error con reintento.
- [ ] **B8.** Estados de carga y botones de guardar protegidos contra doble envío.
- [ ] **B9.** *Comprobación:* con el back local apagado, la app muestra un mensaje comprensible y no se rompe; al encenderlo y reintentar, carga.

### Fase C: Capacitor

- [ ] **C10.** Instalar `@capacitor/core` y `@capacitor/cli`, y ejecutar `npx cap init`.
- [ ] **C11.** `ng build` y comprobar la carpeta de salida. Poner esa ruta en `webDir`.
- [ ] **C12.** Instalar `@capacitor/android`, ejecutar `npx cap add android` y `npx cap sync android`.
- [ ] **C13.** Verificar el origen de la app (`https://localhost` o `http://localhost`) y pasárselo al back para `CORS_ORIGINS`.
- [ ] **C14.** Quitar el modo cleartext si estaba activo.

### Fase D: APK

- [ ] **D15.** `npx cap open android`. Esperar a que termine la primera sincronización de Gradle (es lenta).
- [ ] **D16.** Generar el APK (*Build APK* o `./gradlew assembleDebug`).
- [ ] **D17.** Instalarlo en el móvil.
- [ ] **D18.** *Comprobación final:* con la **wifi desactivada (datos móviles)**, la app abre, despierta el back, y se puede crear un circuito, registrar una carrera y verla en el calendario.

## Problemas previstos

- **Pantalla en blanco al abrir la app:** `webDir` mal apuntado, o `ng build` sin hacer antes del `sync`.
- **La app no conecta con el back:** la URL de producción no se está usando (sigue `/api` relativo), o falta CORS.
- **Error de CORS solo en el APK:** el origen de la app no está en `CORS_ORIGINS`. En el APK las peticiones no salen desde `localhost:4200`.
- **Contenido mixto:** si el origen de la app es `https` y el back fuera `http`, Android bloquea las llamadas. Con el back en HTTPS no debería ocurrir.
- **La primera petición falla por timeout:** es el arranque en frío. Revisar el *timeout* y el mensaje de espera; reintentar suele bastar.
- **Gradle falla por la versión de Java:** se está usando el JDK 25 del sistema. Cambiar al JDK incluido en Android Studio.
- **Primera sincronización de Gradle muy lenta:** es normal.
- **El APK no refleja los últimos cambios:** faltó `ng build` y `npx cap sync android`.
- **Fechas desplazadas un día:** al convertir `"2026-12-19"` con `new Date(...)`, se interpreta como UTC y en algunas zonas sale el día anterior. Tratar las fechas puras como texto o construirlas con año, mes y día por separado.

## Lo que queda fuera de esta fase

Hosting del front (Netlify, Cloudflare Pages), PWA, APK firmado "release", AAB para tienda y cuenta de desarrollador de Google. Solo hace falta si más adelante se quiere distribuir la app.

## Información que aún no se tiene

Preguntar al usuario al empezar:

1. **Sistema operativo del PC** (Windows, Mac o Linux): cambia comandos y rutas.
2. **Si el móvil es Android.**
3. **Estado real del repo del front:** versión de Angular, si ya existe Capacitor y qué pantallas hay hechas.
4. **Versión de Capacitor** que se instala, para verificar el origen de CORS.
5. **URL pública del back en Render**, cuando exista.

## Documentos relacionados

- `DESPLIEGUE.md`: back, base de datos y checklist del despliegue en Render y Neon.
- `CONTRATOS-API.md`: contratos de la API.
- `FRONT-RESUMEN.md`: pantallas, decisiones técnicas del front y fases iniciales. **No recoge el arranque en frío ni los dos entornos**; en caso de diferencia, manda este documento.
- `CONTEXTO.md`: requisitos funcionales del producto.