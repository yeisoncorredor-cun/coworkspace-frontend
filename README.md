# CoworkSpace — Frontend (Ingeniería Web CUN)

Capa de presentación y experiencia de usuario desarrollada con **React + Vite + Tailwind CSS + Framer Motion** para la plataforma de gestión y reserva de espacios de coworking **CoworkSpace**.

## Módulos Funcionales Implementados
1. **Inicio / Dashboard (`/`)**: Resumen dinámico conectado a la API, indicador circular animado de porcentaje de ocupación y accesos rápidos.
2. **Catálogo de Salas (`/salas`)**: Buscador en tiempo real, filtros por estado, modal de **Vista de Detalle** y gestión CRUD (`Crear`, `Editar`, `Eliminar`) restringida exclusivamente al rol `ADMIN`.
3. **Gestión de Reservas (`/reservas`)**:
   - **Vista Cliente (`USUARIO`)**: Formulario interactivo con cálculo de duración, validación `hora_fin > hora_inicio`, prevención de cruces de horario y listado privado de turnos propios.
   - **Panel de Supervisión (`ADMIN`)**: Métricas globales de la sede, auditoría del autor de cada reserva, buscador administrativo y reactivación/cancelación de turnos.
4. **Control de Acceso (`/login`)**: Autenticación y registro con medidor de seguridad de contraseña, bloqueo de escalada de privilegios y credencial digital activa.

## Seguridad y Validaciones en el Cliente
- Sanitización de entradas contra inyección HTML/XSS.
- Control de acceso basado en roles (`USUARIO` vs `ADMIN`) y aislamiento de reservas por usuario.
- Límite de intentos fallidos (*Rate Limiting* en cliente con bloqueo temporal tras 5 intentos).
- Restricción estricta de carga de imágenes (`JPG`, `PNG`, `WEBP` hasta `2 MB`, bloqueando archivos ejecutables o `.svg`).
- Variables de entorno desacopladas mediante `VITE_API_URL` (`.env` excluido en `.gitignore`).

## Instalación y Ejecución Local

```bash
npm install
npm run dev
```

## Compilación para Producción / Cloud

```bash
npm run build
```

## Configuración de Variables de Entorno
Crear un archivo `.env` en la raíz tomando como guía `.env.example`:

```env
VITE_API_URL=http://localhost:3000/api
```