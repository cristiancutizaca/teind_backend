# tienda-backend (NestJS + Postgres)

Backend para que tu **tienda física (POS) + tienda online** compartan **el mismo stock** y la **Caja diaria** funcione como en Grael:

- **Caja por día contable (America/Lima)**: no arrastra movimientos al día siguiente.
- **Apertura automática (lazy-create)**: al entrar a POS/Caja del día se crea la caja si no existe.
- **Cierre manual por fecha** y **reapertura solo Admin/SuperAdmin**.
- **Ventas -> Caja diaria** por **método de pago** (efectivo/yape/plin/tarjeta/transferencia/otro).
- Preparado para **múltiples terminales/cajas** (por ahora usarás 1, pero el modelo ya está).

## Requisitos
- Node 18+ (recomendado 20)
- Docker (opcional, para Postgres)

## 1) Levantar Postgres rápido
```bash
cd tienda-backend
cp .env.example .env
docker compose up -d
```

## 2) Instalar deps y correr
```bash
npm i
npm run start:dev
```

API: `http://localhost:3001/api`

## Credenciales seed (dev)
Se crea automáticamente un super admin si no existe:

- Email: `admin@tienda.local`
- Password: `admin123`

(Se configura en `.env` con `SEED_SUPER_ADMIN_*`)

## Endpoints principales

### Auth
- `POST /api/auth/login` body:
```json
{ "email": "admin@tienda.local", "password": "admin123" }
```

### Terminales (cajas)
- `GET /api/terminals`
- `POST /api/terminals` `{ "name": "CAJA 2" }`

### Productos
- `GET /api/products`
- `POST /api/products`
- `PATCH /api/products/:id`

### Caja diaria (por fecha)
- `GET /api/cash-days/today?terminalId=...`
- `GET /api/cash-days/by-date/2026-01-12?terminalId=...`
- `GET /api/cash-days/:id/movements`
- `POST /api/cash-days/:id/movements` (ingreso/egreso manual)
- `POST /api/cash-days/:id/close`
- `POST /api/cash-days/:id/reopen` (solo admin/super)

### Ventas (POS/Online)
- `GET /api/sales?date=YYYY-MM-DD`
- `POST /api/sales` (transaccional: venta + items + pagos + stock + movimientos caja)

## Nota sobre migraciones
Está con `synchronize: true` para que avances rápido.
Cuando ya estés listo para producción, lo cambiamos a **migrations**.
