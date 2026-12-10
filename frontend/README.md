# PEDIDOS360 Frontend

Frontend MVP en Angular para PEDIDOS360. Consume la API REST FastAPI existente.

## Requisitos

- Node.js (probado con Node 26) y npm
- Backend PEDIDOS360 ejecutándose (por defecto en `http://127.0.0.1:8000`)
- CORS habilitado en el backend para el origen del frontend (por ejemplo `http://localhost:4200`)

## Configuración

La URL base de la API se configura en:

- `src/environments/environment.ts`
- `src/environments/environment.development.ts`

Variable/propiedad:

```ts
export const environment = {
  apiUrl: 'http://127.0.0.1:8000',
};
```

Ajusta `apiUrl` si el backend corre en otra URL.

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

Aplicación: `http://localhost:4200`

## Build

```bash
npm run build
```

## Pruebas

```bash
npm test
```

## Usuarios demo (seed del backend)

Usa los usuarios seed provistos por el backend. El frontend no define credenciales propias.

Ejemplo esperado por roles (reemplazar con los seeds reales del backend):

- `admin`: `<email_admin>` / `<password>`
- `soporte`: `<email_soporte>` / `<password>`
- `cliente`: `<email_cliente>` / `<password>`

## Funcionalidades MVP

- Login JWT y cierre de sesión.
- Perfil del usuario autenticado (`/users/me`).
- Categorías: listado y creación (solo admin).
- Productos: listado, detalle y creación (solo admin).
- Pedidos: creación (cliente), listado/detalle y cambio de estado (admin/soporte).
- Manejo de errores de API (400/401/403/404/409/422/500).

## Notas

- El token JWT se almacena en `localStorage` (MVP).
- El total mostrado al crear pedido es estimado en UI; el total real lo calcula el backend.
- No se inventan endpoints: solo se usan los endpoints definidos para el MVP.
