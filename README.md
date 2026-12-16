# CanchaYa, frontend

Aplicación web de reserva de canchas deportivas (Vue 3 + Quasar). Se conecta al backend Laravel de CanchaYa.

## Pantallas
- **Cliente**: inicio, reservar (tablero de disponibilidad con buscador por fecha, tipo de cancha y cancha), mis reservas (con buscador y PDF) y canchas con imágenes.
- **Administrador**: panel, disponibilidad (reserva a nombre de un cliente), reservas (buscador por fecha, tipo de cancha, cancha y cliente, con PDF), gestión de canchas y reportes por rango de fechas con PDF.
- Acceso: inicio de sesión y registro de clientes.

## Cómo ejecutarlo
```
npm install
npm run dev
```
El backend debe estar activo en `http://localhost:8000` (`php artisan serve`). Para usar otra dirección, define `QCLI_API_URL` (por ejemplo `QCLI_API_URL=http://192.168.1.10:8000/api`).

## Imágenes de las canchas
Están en `public/canchas/` (planos de cada cancha). Para usar fotos reales, copia la imagen a esa carpeta y cambia la ruta en Canchas, Editar, campo Imagen. En `public/canchas/fotos/` hay tres fotos de ejemplo.

Basado en la plantilla Quasar Admin (licencia en `LICENSE.md`).
