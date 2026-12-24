# App Tracking Front

Frontend Angular + Capacitor para registrar carreras, circuitos, perfil y feedback.

## API

El frontend usa la versión v1 de la API:

- Base de producción: `https://app-tracking-back.onrender.com/api/v1`
- Desarrollo: `/api/v1`, resuelto mediante el proxy de Angular hacia `http://localhost:8080`
- Salud del backend: `https://app-tracking-back.onrender.com/actuator/health`

Endpoints principales:

| Recurso | Endpoint |
|---|---|
| Carreras | `/api/v1/carreras` |
| Circuitos | `/api/v1/circuitos` |
| Perfil | `/api/v1/perfil` |
| Feedback | `/api/v1/feedback` |

No mezclar `/api/...` y `/api/v1/...`: el despliegue del backend determina qué prefijo está publicado.

## Desarrollo

Requisitos: Node.js compatible con Angular 22 y el CLI disponible mediante el proyecto.

```bash
npm install
npm start
```

La aplicación de desarrollo estará en `http://localhost:4200`.

## Build web

```bash
npm run build
npm test
```

La salida de producción se genera en `dist/app-tracking-front/browser`.

## Android / Capacitor

Generar el APK de depuración:

```bash
npm run android:apk
```

También se pueden ejecutar los pasos por separado:

```bash
npm run build
npx cap sync android
cd android
gradlew.bat assembleDebug
```

El APK resultante:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

El SDK de Android debe estar instalado y `android/local.properties` debe contener la ruta local:

```properties
sdk.dir=C:\\Users\\angel\\AppData\\Local\\Android\\Sdk
```

No se necesita Google Play para instalar manualmente un APK de depuración.

## Configuración de producción

Las URLs se mantienen en `src/environments/environment.ts`. Dentro del APK no existe el proxy de Angular, por lo que se debe usar la URL pública completa del backend.

El backend desplegado debe permitir el origen de Capacitor:

```text
https://localhost
```

También puede necesitarse `http://localhost` para ciertas configuraciones o versiones antiguas de Android.

Render puede asignar el puerto interno `10000` u otro. El front debe usar la URL pública HTTPS del servicio, no el puerto interno.
