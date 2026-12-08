# Prueba técnica – Viamatica

## 1. Descripción

Sistema de administración de personas y usuarios desarrollado como parte de la prueba técnica para el cargo de Desarrollador Senior PHP Laravel y React.

La aplicación implementa autenticación, autorización por roles, mantenimiento de usuarios, control de sesiones, auditoría, recuperación de contraseña, importación masiva y estadísticas administrativas.

**Autor:** Víctor Cabezas.

## 2. Tecnologías utilizadas

| Tecnología | Versión utilizada |
|---|---|
| PHP | 8.3.37 |
| Laravel | 12.75.0 |
| React | Frontend SPA |
| Node.js | 24.23.0 |
| npm | 11.21.3 |
| MariaDB | 10.11.19 |
| Laravel Sanctum | Autenticación mediante tokens |
| Bootstrap | Interfaz responsive |
| PHPUnit | Pruebas automatizadas |
| Git | Control de versiones |

## 3. Arquitectura

El backend utiliza una arquitectura MVC complementada con una capa de servicios.

- Controllers: recepción de peticiones HTTP y respuestas JSON.
- Form Requests: validación centralizada de datos.
- Services: implementación de reglas de negocio.
- Models: persistencia mediante Eloquent ORM.
- Policies: autorización por roles y propiedad de recursos.
- Middleware: autenticación y validación de sesiones.
- Resources: transformación de respuestas de la API.
- Migrations y Seeders: estructura y datos iniciales.

El frontend utiliza React con componentes reutilizables, hooks personalizados, servicios HTTP, contexto de autenticación y rutas protegidas.

Esta separación facilita el mantenimiento, las pruebas y la evolución independiente de cada componente.

## 4. Instalación

### Requisitos

- PHP 8.3 con las extensiones requeridas por Laravel, incluyendo PDO MySQL, PDO SQLite y mbstring.
- Composer.
- Node.js y npm.
- MySQL o MariaDB.
- Git.

### Backend

Desde la raíz del repositorio:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Crear la base de datos:

```sql
CREATE DATABASE IF NOT EXISTS viamatica_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Configurar el archivo `.env`:

```env
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=viamatica_db
DB_USERNAME=root
DB_PASSWORD=

FRONTEND_URL=http://localhost:5173

AUTH_SESSION_LIFETIME=60
AUTH_MAX_FAILED_ATTEMPTS=3

MAIL_MAILER=log
```

Ajustar las credenciales según el entorno local.

Ejecutar:

```bash
php artisan migrate --seed
php artisan serve --port=8000
```

La API estará disponible en:

http://localhost:8000/api

### Frontend

En otra terminal, desde la raíz del repositorio:

```bash
cd frontend
npm ci
cp .env.example .env
```

Configurar:

```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Viamatica
```

Ejecutar:

```bash
npm run dev
```

La aplicación estará disponible en:

http://localhost:5173

## 5. Usuarios de demostración

| Usuario | Correo | Rol |
|---|---|---|
| Admin2026 | cperezl@mail.com | ADMIN |
| Admin2027 | mtorresr@mail.com | ADMIN |
| Usuario2026 | jpiguavel@mail.com | USER |

Contraseña inicial de demostración:

```text
Prueba@2026
```

Los usuarios se generan mediante seeders exclusivamente en ambientes local y testing. Estas credenciales no deben utilizarse en producción.

## 6. Funcionalidades implementadas

### Autenticación y seguridad

- Inicio de sesión mediante correo o nombre de usuario.
- Contraseñas almacenadas mediante hash seguro.
- Bloqueo después de tres intentos fallidos consecutivos.
- Desbloqueo administrativo.
- Una sesión activa por usuario.
- Expiración y revocación de tokens.
- Cierre de sesión.
- Recuperación de contraseña mediante token temporal de un solo uso.
- Auditoría de autenticación y acciones administrativas.
- Autorización mediante roles y políticas.

### Administración de usuarios

- Registro, consulta, edición y eliminación lógica.
- Validación de identificación y nombre de usuario.
- Generación automática de correo electrónico.
- Prevención de registros duplicados.
- Paginación, filtros y ordenamiento desde el servidor.
- Edición del perfil propio.
- Restricciones para modificar otras cuentas administrativas.

### Importación masiva

Importación de usuarios mediante archivos CSV, disponible únicamente para administradores.

Cada fila se valida individualmente. Los registros válidos se almacenan mediante transacciones independientes y los registros inválidos se reportan con sus respectivos errores.

El reprocesamiento de un archivo no genera usuarios duplicados.

### Interfaz

- Menú dinámico obtenido desde la base de datos según el rol.
- Dashboard administrativo.
- Pantalla de bienvenida con información personal.
- Información de sesión actual y anterior.
- Historial de intentos fallidos.
- Componentes reutilizables.
- Estados de carga, errores y resultados vacíos.
- Diseño responsive y rutas protegidas.

## 7. API REST

| Método | Endpoint |
|---|---|
| POST | /api/login |
| POST | /api/logout |
| GET | /api/me |
| POST | /api/forgot-password |
| POST | /api/reset-password |
| GET | /api/menu |
| GET | /api/users |
| POST | /api/users |
| GET | /api/users/{id} |
| PUT/PATCH | /api/users/{id} |
| DELETE | /api/users/{id} |
| PATCH | /api/users/{id}/unlock |
| POST | /api/users/import |
| GET | /api/dashboard/statistics |

Los endpoints protegidos requieren un token Bearer válido.

Se utilizan respuestas JSON y códigos HTTP acordes con el resultado de las operaciones.

## 8. Base de datos

La estructura se administra mediante migraciones de Laravel.

Entidades principales:

- persons
- users
- roles
- role_user
- menu_options
- role_menu_option
- user_sessions
- audit_logs
- personal_access_tokens
- password_reset_tokens

Se implementan claves foráneas, restricciones únicas, índices, transacciones y eliminación lógica.

### Scripts SQL

La carpeta database contiene:

- 01_create_database.sql: creación de la base de datos.
- 02_dashboard_statistics.sql: procedimiento almacenado.
- 03_execution_plans.sql: consultas EXPLAIN y validación de estadísticas.

El procedimiento almacenado sp_dashboard_statistics calcula los indicadores administrativos directamente desde la base de datos.

Las migraciones crean automáticamente el procedimiento en conexiones MySQL/MariaDB. El script independiente permite verificarlo o recrearlo después de ejecutar las migraciones.

### Rendimiento

Resultados obtenidos mediante EXPLAIN en MariaDB:

| Consulta | Índice | Filas estimadas |
|---|---|---:|
| Usuario | users_username_unique | 1 |
| Correo | users_email_unique | 1 |
| Autenticación | Index merge | 2 |
| Estado | users_status_index | 23 |
| Auditoría | audit_logs_event_created_at_index | 5 |

La búsqueda de sesión activa utiliza una restricción única sobre active_user_id. En una validación anterior se obtuvo una estimación de una fila.

Estos índices permiten optimizar las búsquedas frecuentes y garantizar restricciones de unicidad.

Se utiliza carga anticipada de relaciones mediante Eloquent para reducir consultas N+1.

Las cifras corresponden a estimaciones del optimizador sobre datos de demostración, no a pruebas de carga.

## 9. Concurrencia

### Sesión única

Se utilizan transacciones, bloqueo de registros y una restricción única sobre active_user_id.

Prueba realizada mediante dos solicitudes simultáneas:

- Primera solicitud: HTTP 200.
- Segunda solicitud: HTTP 409.
- Resultado: una única sesión activa y un único token.

### Generación de correo

Se utilizan restricciones únicas y reintentos controlados ante colisiones.

Dos solicitudes simultáneas de registro obtuvieron HTTP 201 y generaron correos diferentes:

- mzambranov@mail.com
- mzambranov1@mail.com

## 10. Pruebas automatizadas

Ejecutar desde backend:

```bash
php artisan test
```

Resultado obtenido:

```text
Tests:    107 passed (609 assertions)
Duration: 5.17s
```

Cobertura funcional de las pruebas:

- Autenticación.
- Bloqueo y desbloqueo.
- Sesiones activas.
- Expiración y revocación.
- Recuperación de contraseña.
- Autorización.
- CRUD.
- Restricciones de duplicidad.
- Importación masiva.
- Menú dinámico.
- Dashboard.
- Información de bienvenida.
- Migraciones y factories.

Las pruebas automatizadas utilizan SQLite en memoria para mantener aislada la base de datos de desarrollo.

El procedimiento almacenado, los planes de ejecución y las pruebas manuales de concurrencia fueron validados en MariaDB.

Para verificar la compilación del frontend:

```bash
cd frontend
npm run build
```

## 11. Consideraciones para Linux

Asignar permisos de escritura al usuario que ejecuta PHP sobre storage y bootstrap/cache.

En un entorno local donde el usuario actual ejecuta PHP:

```bash
chmod -R u+rwX storage bootstrap/cache
```

Limpiar caché:

```bash
php artisan optimize:clear
```

Consultar logs:

```bash
tail -f storage/logs/laravel.log
```

Consultar rutas y migraciones:

```bash
php artisan route:list
php artisan migrate:status
```

En producción se debe configurar HTTPS, credenciales independientes, permisos adecuados, APP_DEBUG=false y un servidor web que apunte al directorio public de Laravel.

## 12. Decisiones técnicas y limitaciones

- Se seleccionó MariaDB mediante el controlador MySQL de Laravel.
- El procedimiento almacenado es específico de MySQL/MariaDB. Para SQLite se utiliza una implementación equivalente mediante consultas.
- Se seleccionó CSV como formato de importación masiva.
- La auditoría se persiste en base de datos, sin una pantalla independiente de consulta.
- La recuperación de contraseña utiliza MAIL_MAILER=log para demostración local. El enlace se puede consultar en storage/logs/laravel.log. En producción debe configurarse SMTP y evitar registrar enlaces de recuperación.
- El frontend almacena el token de autenticación en el navegador. En producción se debe reforzar la protección contra XSS y evaluar cookies HttpOnly.
- No se realizaron pruebas de carga masiva ni una suite automatizada de extremo a extremo del frontend.
- No se incluye un despliegue en producción.

## 13. Control de versiones

El desarrollo se realizó mediante commits incrementales y descriptivos.

Los archivos de configuración privada, dependencias y logs se excluyen mediante .gitignore.

Se incluyen archivos .env.example para facilitar la instalación reproducible del proyecto.

---

Proyecto desarrollado para la evaluación técnica de Viamatica.