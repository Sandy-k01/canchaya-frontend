# CanchaYa, frontend

Aplicación web de reserva de canchas deportivas (Vue 3 + Quasar). Se conecta al backend Laravel de CanchaYa.

## Pantallas
- **Cliente**: inicio, reservar (tablero de disponibilidad por hora), mis reservas, canchas.
- **Administrador**: panel, disponibilidad, reservas del día, gestión de canchas y horarios, ocupación.
- Acceso: inicio de sesión y registro de clientes.

## Cómo ejecutarlo
```
npm install
npm run dev
```
El backend debe estar activo en `http://localhost:8000` (`php artisan serve`). Para usar otra dirección, define `QCLI_API_URL` (por ejemplo `QCLI_API_URL=http://192.168.1.10:8000/api`).

Basado en la plantilla Quasar Admin (licencia en `LICENSE.md`).
