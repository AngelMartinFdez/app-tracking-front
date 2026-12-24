# Changelog

## API v1

- Versionado de las rutas del frontend hacia `/api/v1`.
- Endpoints documentados:
  - `/api/v1/carreras`
  - `/api/v1/circuitos`
  - `/api/v1/perfil`
  - `/api/v1/feedback`
- Desarrollo configurado mediante proxy `/api/v1` hacia el backend local.
- Capacitor y Android preparados para usar la URL pública de producción.
- Añadido chequeo de salud de `/actuator/health`, timeout largo y aviso de arranque frío.

## Despliegue y compatibilidad

- Versión actual del último despliegue front documentado: commit `49d1d66`.
- El último despliegue que no exponga `/api/v1` debe actualizarse o mantenerse en una versión compatible.
- Si el backend desplegado solo ofrece `/api/...`, el front v1 dará errores HTTP hasta publicar el backend v1 o alinear ambos despliegues.
- La comprobación de salud no depende de `/api/v1`; cuelga de la raíz `/actuator/health`.
