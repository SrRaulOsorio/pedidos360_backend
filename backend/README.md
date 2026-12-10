# PEDIDOS360 Backend (MVP)

Backend de prueba técnica (FastAPI + MySQL) para evaluación de candidatos de soporte técnico.

## Requisitos

- Python 3.11+
- MySQL 8+

## 1) Crear base de datos desde cero

Ejecuta el esquema (crea la BD `pedidos360` desde cero, con tablas relacionadas):

```bash
mysql -u root -p < db/schema.sql
```

Carga datos de prueba:

```bash
mysql -u root -p < db/seed.sql
```

## 2) Configurar entorno

```bash
cp .env.example .env
# Ajusta DB_*, DATABASE_URL y JWT_SECRET
```

## 3) Instalar dependencias y ejecutar

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API: `http://127.0.0.1:8000`  
Docs Swagger: `http://127.0.0.1:8000/docs`  
Health: `GET /health`

## Usuarios seed

| Rol | Email | Password | Estado esperado |
|---|---|---|---|
| admin | admin@pedidos360.com | Admin123! | activo |
| soporte | soporte@pedidos360.com | Soporte123! | activo |
| cliente | cliente@pedidos360.com | Cliente123! | activo |

## Auth (JWT)

### Login
```bash
curl -X POST http://127.0.0.1:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pedidos360.com","password":"Admin123!"}'
```

Respuesta:
```json
{"access_token":"<JWT>","token_type":"bearer"}
```

### Perfil autenticado
```bash
curl http://127.0.0.1:8000/users/me \
  -H "Authorization: Bearer <JWT>"
```

## Categorías

Listar:
```bash
curl http://127.0.0.1:8000/categories -H "Authorization: Bearer <JWT>"
```

Crear (solo admin):
```bash
curl -X POST http://127.0.0.1:8000/categories \
  -H "Authorization: Bearer <JWT_ADMIN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Lácteos","description":"Productos lácteos"}'
```

Error esperado (duplicado): `409` con `detail`.

## Productos

Listar / detalle:
```bash
curl http://127.0.0.1:8000/products -H "Authorization: Bearer <JWT>"
curl http://127.0.0.1:8000/products/1 -H "Authorization: Bearer <JWT>"
```

Crear (solo admin):
```bash
curl -X POST http://127.0.0.1:8000/products \
  -H "Authorization: Bearer <JWT_ADMIN>" \
  -H "Content-Type: application/json" \
  -d '{"category_id":1,"name":"Jugo 1L","sku":"BEB-003","price":4800,"stock":20,"is_active":true}'
```

Errores esperados:
- SKU duplicado: `409`
- Categoría inexistente: `400`
- Producto inexistente: `404`

## Pedidos

Crear pedido (cliente):
```bash
curl -X POST http://127.0.0.1:8000/orders \
  -H "Authorization: Bearer <JWT_CLIENTE>" \
  -H "Content-Type: application/json" \
  -d '{"notes":"Pedido prueba","items":[{"product_id":1,"quantity":2},{"product_id":3,"quantity":1}]}'
```

Listar / detalle:
```bash
curl http://127.0.0.1:8000/orders -H "Authorization: Bearer <JWT>"
curl http://127.0.0.1:8000/orders/1 -H "Authorization: Bearer <JWT>"
```

Cambiar estado (admin/soporte):
```bash
curl -X PATCH http://127.0.0.1:8000/orders/1/status \
  -H "Authorization: Bearer <JWT_ADMIN_O_SOPORTE>" \
  -H "Content-Type: application/json" \
  -d '{"status":"pagado"}'
```

Estados válidos: `pendiente`, `pagado`, `cancelado`.

## Errores comunes (esperados)

- `401`: credenciales inválidas / token faltante o inválido
- `403`: rol sin permisos
- `404`: recurso no encontrado
- `409`: conflicto (duplicado)
- `422`: validación de payload

## Prueba técnica

Si eres candidato, revisa `docs/prueba-candidato.md`.
