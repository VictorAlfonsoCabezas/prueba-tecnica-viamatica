# Prueba Técnica Viamatica – Laravel & React

## 1. Descripción del proyecto

Sistema web para la administración de personas y usuarios, desarrollado como parte de la prueba técnica para el cargo de Desarrollador Senior PHP Laravel y React.

La aplicación permite gestionar usuarios, controlar accesos mediante roles, administrar sesiones, recuperar contraseñas, importar usuarios masivamente y consultar estadísticas administrativas.

**Desarrollado por:** Víctor Cabezas.

---

## 2. Acceso rápido al sistema

Una vez realizada la instalación y ejecutadas las migraciones y seeders, se podrá acceder a la aplicación mediante las siguientes direcciones:

| Servicio | Dirección |
|---|---|
| Aplicación web | http://localhost:5173 |
| Backend Laravel | http://localhost:8000 |
| API REST | http://localhost:8000/api |

### Usuarios de prueba

Los siguientes usuarios se generan automáticamente al ejecutar los seeders en una instalación nueva.

| Usuario | Correo electrónico | Contraseña | Rol |
|---|---|---|---|
| Admin2026 | cperezl@mail.com | Prueba@2026 | Administrador |
| Admin2027 | mtorresr@mail.com | Prueba@2026 | Administrador |
| Usuario2026 | jpiguavel@mail.com | Prueba@2026 | Usuario común |

Se puede iniciar sesión utilizando el nombre de usuario o el correo electrónico.

**Administrador:** puede gestionar usuarios comunes, desbloquear cuentas, importar archivos CSV y consultar estadísticas.

**Usuario común:** puede consultar su información personal y editar los campos permitidos de su perfil.

Estas credenciales son exclusivamente para ambientes de desarrollo y pruebas.

---

## 3. Tecnologías utilizadas

| Tecnología | Descripción |
|---|---|
| PHP 8.3.37 | Lenguaje del backend |
| Laravel 12.75.0 | Framework backend |
| React | Framework de interfaz de usuario |
| Vite | Herramienta de desarrollo y compilación |
| Bootstrap | Diseño responsive |
| Axios | Comunicación con la API REST |
| Laravel Sanctum | Autenticación mediante tokens |
| MariaDB 10.11.19 | Motor de base de datos |
| Node.js 24.23.0 | Entorno de ejecución frontend |
| npm 11.21.3 | Gestión de dependencias frontend |
| PHPUnit | Pruebas automatizadas |
| Git | Control de versiones |

---

## 4. Estructura del proyecto

```text
prueba-viamatica/
├── backend/
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   ├── tests/
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .env.example
├── database/
│   ├── 01_create_database.sql
│   ├── 02_dashboard_statistics.sql
│   └── 03_execution_plans.sql
├── .gitignore
└── README.md
```

---

## 5. Instalación del proyecto

### 5.1. Requisitos previos

Tener instalados los siguientes componentes:

- Git.
- PHP 8.3 o superior compatible con Laravel 12.
- Composer.
- Node.js y npm.
- MySQL o MariaDB.
- Extensiones PHP requeridas por Laravel, incluyendo PDO MySQL, PDO SQLite y mbstring.

### 5.2. Configuración del backend

Desde la raíz del proyecto, ejecutar:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

### 5.3. Crear la base de datos

Ejecutar la siguiente sentencia en MySQL o MariaDB:

```sql
CREATE DATABASE IF NOT EXISTS viamatica_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

También se puede utilizar el archivo:

```text
database/01_create_database.sql
```

### 5.4. Configurar las variables de entorno

Abrir el archivo `backend/.env` y verificar las siguientes configuraciones:

```env
APP_NAME=Viamatica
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

Modificar el usuario y la contraseña de la base de datos según el entorno de instalación.

### 5.5. Ejecutar migraciones y seeders

```bash
php artisan migrate --seed
```

Este comando realiza automáticamente las siguientes operaciones:

- Creación de tablas.
- Creación de relaciones e índices.
- Creación del procedimiento almacenado.
- Registro de roles.
- Registro de opciones del menú.
- Asignación de permisos.
- Creación de usuarios de demostración.

### 5.6. Iniciar el backend

```bash
php artisan serve --port=8000
```

Mantener esta terminal abierta.

### 5.7. Configurar el frontend

Abrir una segunda terminal y, desde la raíz del proyecto, ejecutar:

```bash
cd frontend
npm ci
cp .env.example .env
```

Verificar el contenido del archivo `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Viamatica
```

### 5.8. Iniciar el frontend

```bash
npm run dev
```

Abrir el navegador e ingresar a:

**http://localhost:5173**

Utilizar cualquiera de las credenciales indicadas en la sección 2.

---

## 6. Funcionalidades implementadas

### 6.1. Autenticación

- Inicio de sesión mediante correo electrónico o nombre de usuario.
- Validación de credenciales.
- Almacenamiento seguro de contraseñas mediante hash.
- Autenticación mediante tokens.
- Control de una única sesión activa por usuario.
- Expiración y revocación de sesiones.
- Cierre de sesión.
- Bloqueo automático después de tres intentos fallidos consecutivos.
- Desbloqueo de cuentas por un administrador.
- Recuperación de contraseña mediante token temporal de un solo uso.

### 6.2. Administración de usuarios

- Registro de personas y usuarios.
- Consulta de usuarios.
- Edición de usuarios.
- Eliminación lógica.
- Búsqueda por diferentes criterios.
- Filtros por estado.
- Paginación desde el servidor.
- Ordenamiento de columnas.
- Generación automática de correo electrónico.
- Prevención de registros duplicados.
- Validación de campos obligatorios.

### 6.3. Roles y permisos

El sistema dispone de dos roles principales:

| Funcionalidad | Administrador | Usuario común |
|---|---|---|
| Iniciar sesión | Sí | Sí |
| Consultar perfil propio | Sí | Sí |
| Editar perfil propio | Sí | Sí |
| Consultar otros usuarios comunes | Sí | No |
| Crear usuarios | Sí | No |
| Editar otros usuarios comunes | Sí | No |
| Eliminar usuarios comunes | Sí | No |
| Desbloquear usuarios comunes | Sí | No |
| Importar usuarios | Sí | No |
| Consultar dashboard | Sí | No |
| Modificar otros administradores | No | No |

Los permisos se validan directamente en el backend mediante políticas de autorización.

### 6.4. Importación masiva

El administrador puede importar usuarios mediante archivos CSV.

El sistema permite:

- Descargar una plantilla de ejemplo.
- Validar la estructura del archivo.
- Validar cada registro individualmente.
- Registrar las filas válidas.
- Reportar las filas que contienen errores.
- Mostrar un resumen de registros procesados.
- Evitar duplicados al procesar nuevamente un archivo.

Formato del archivo:

```csv
first_name,second_name,first_last_name,second_last_name,identification,birth_date,username,password
Pedro,Andres,Gomez,Vera,1712345678,1995-05-10,PedroGomez01,Prueba@2026
```

La importación utiliza transacciones independientes por registro. Una fila incorrecta no impide el procesamiento de las demás filas válidas.

### 6.5. Dashboard administrativo

Presenta indicadores calculados directamente desde el backend:

- Total de usuarios comunes.
- Usuarios activos.
- Usuarios inactivos.
- Usuarios bloqueados.
- Sesiones activas.
- Total histórico de sesiones.
- Intentos fallidos de autenticación.

### 6.6. Pantalla de bienvenida

Muestra la información personal del usuario autenticado, incluyendo:

- Nombres y apellidos.
- Identificación.
- Fecha de nacimiento.
- Nombre de usuario.
- Correo electrónico.
- Rol asignado.
- Estado de la cuenta.
- Fecha de inicio de sesión actual.
- Fecha de inicio de sesión anterior.
- Total histórico de intentos fallidos.

### 6.7. Menú dinámico

Las opciones del menú se obtienen desde la base de datos de acuerdo con los roles asignados al usuario.

### 6.8. Auditoría

Se almacenan registros de eventos relacionados con:

- Inicio de sesión exitoso.
- Intentos fallidos.
- Accesos denegados.
- Cierre de sesión.
- Bloqueo y desbloqueo de cuentas.
- Creación, actualización y eliminación de usuarios.

Los registros incluyen información del evento, resultado, usuario relacionado, fecha y datos de la solicitud, sin almacenar contraseñas ni tokens de autenticación.

---

## 7. Reglas de negocio

### Nombre de usuario

- Debe ser único.
- Entre 8 y 20 caracteres.
- Únicamente caracteres alfanuméricos.
- Al menos una letra mayúscula.
- Al menos un número.

### Contraseña

- Mínimo 8 caracteres.
- Al menos una letra mayúscula.
- Al menos un carácter especial.
- No permite espacios.
- Se almacena mediante hash seguro.

### Identificación

- Debe contener 10 dígitos.
- Debe ser única.
- No permite cuatro dígitos iguales consecutivos.
- Una persona solamente puede tener una cuenta de usuario.

### Correo electrónico

Se genera automáticamente utilizando:

1. Primera letra del primer nombre.
2. Primer apellido.
3. Primera letra del segundo apellido, cuando exista.
4. Dominio `@mail.com`.

Ejemplo:

```text
Nombre: Juan
Primer apellido: Piguave
Segundo apellido: Loor

Correo generado: jpiguavel@mail.com
```

Si el correo ya existe, se agrega un sufijo numérico:

```text
jpiguavel@mail.com
jpiguavel1@mail.com
jpiguavel2@mail.com
```

---

## 8. Arquitectura de la solución

### Backend

Se utiliza una arquitectura MVC complementada con una capa de servicios para separar las responsabilidades.

| Componente | Responsabilidad |
|---|---|
| Controllers | Recibir peticiones y devolver respuestas HTTP |
| Form Requests | Validar los datos recibidos |
| Services | Ejecutar las reglas de negocio |
| Models | Gestionar entidades y persistencia |
| Policies | Validar permisos y propiedad de recursos |
| Middleware | Validar autenticación y sesiones |
| Resources | Estandarizar las respuestas de la API |
| Migrations | Administrar la estructura de base de datos |
| Seeders | Generar información inicial |
| Tests | Verificar el comportamiento del sistema |

Flujo general:

```text
Petición HTTP
     |
     v
Rutas y Middleware
     |
     v
Controller / Form Request
     |
     v
Service / Policy
     |
     v
Model / Eloquent ORM
     |
     v
Base de datos
```

Esta arquitectura permite mantener las reglas de negocio separadas de los controladores, facilita las pruebas automatizadas y mejora el mantenimiento del código.

### Frontend

El frontend utiliza una arquitectura basada en componentes reutilizables.

```text
src/
├── api/
├── components/
├── context/
├── hooks/
├── layouts/
├── pages/
├── routes/
├── services/
├── styles/
└── utils/
```

Se utilizan servicios HTTP, hooks personalizados, contexto de autenticación, rutas protegidas y componentes reutilizables para mantener separadas la presentación y la comunicación con el backend.

---

## 9. Endpoints de la API REST

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/login | Iniciar sesión |
| POST | /api/logout | Cerrar sesión |
| GET | /api/me | Consultar usuario autenticado |
| POST | /api/forgot-password | Solicitar recuperación de contraseña |
| POST | /api/reset-password | Restablecer contraseña |
| GET | /api/menu | Consultar menú autorizado |
| GET | /api/users | Listar usuarios |
| POST | /api/users | Crear usuario |
| GET | /api/users/{id} | Consultar usuario |
| PUT/PATCH | /api/users/{id} | Actualizar usuario |
| DELETE | /api/users/{id} | Eliminar usuario |
| PATCH | /api/users/{id}/unlock | Desbloquear usuario |
| POST | /api/users/import | Importar usuarios |
| GET | /api/dashboard/statistics | Consultar estadísticas |

Los endpoints protegidos requieren autenticación mediante Bearer Token.

### Códigos HTTP utilizados

| Código | Descripción |
|---|---|
| 200 | Operación exitosa |
| 201 | Registro creado |
| 401 | No autenticado |
| 403 | Acceso no autorizado |
| 404 | Recurso no encontrado |
| 409 | Conflicto de sesión activa |
| 422 | Error de validación |
| 429 | Límite de solicitudes alcanzado |
| 500 | Error interno del servidor |

---

## 10. Base de datos

La base de datos se administra mediante migraciones y seeders de Laravel.

### Tablas principales

| Tabla | Descripción |
|---|---|
| persons | Información personal |
| users | Cuentas de usuario |
| roles | Roles del sistema |
| role_user | Relación entre usuarios y roles |
| menu_options | Opciones del menú |
| role_menu_option | Opciones autorizadas por rol |
| user_sessions | Control e historial de sesiones |
| audit_logs | Auditoría de eventos |
| personal_access_tokens | Tokens de autenticación |
| password_reset_tokens | Tokens de recuperación |

### Integridad de datos

Se utilizan:

- Claves primarias y foráneas.
- Restricciones únicas.
- Índices.
- Transacciones.
- Bloqueo de registros.
- Eliminación lógica.
- Consultas parametrizadas mediante Eloquent.

### Scripts SQL

| Archivo | Descripción |
|---|---|
| 01_create_database.sql | Creación de la base de datos |
| 02_dashboard_statistics.sql | Creación del procedimiento almacenado |
| 03_execution_plans.sql | Validación de índices y planes de ejecución |

El procedimiento almacenado se crea automáticamente mediante las migraciones. No es necesario ejecutar manualmente el segundo script durante una instalación normal.

Para ejecutar los scripts manualmente desde la raíz del proyecto:

```bash
mysql -u root -p < database/01_create_database.sql
```

Después de ejecutar las migraciones:

```bash
mysql -u root -p < database/02_dashboard_statistics.sql
mysql -u root -p < database/03_execution_plans.sql
```

### Procedimiento almacenado

Se implementó el procedimiento:

```sql
CALL sp_dashboard_statistics();
```

Su responsabilidad es calcular los indicadores del dashboard administrativo directamente desde la base de datos.

---

## 11. Rendimiento e índices

Se realizaron consultas EXPLAIN para verificar el uso de índices en las operaciones principales.

### Resultados obtenidos

| Consulta | Índice utilizado | Filas estimadas |
|---|---|---:|
| Búsqueda por usuario | users_username_unique | 1 |
| Búsqueda por correo | users_email_unique | 1 |
| Autenticación | Index merge | 2 |
| Filtrado por estado | users_status_index | 23 |
| Búsqueda de sesión activa | user_sessions_active_user_id_unique | 1 |
| Consulta de auditoría | audit_logs_event_created_at_index | 5 |

Los índices únicos permiten optimizar las búsquedas y garantizar la integridad de los datos.

Adicionalmente, se utiliza carga anticipada de relaciones mediante Eloquent para reducir el problema de consultas N+1.

La paginación, los filtros y el ordenamiento se ejecutan directamente desde el servidor.

Los resultados corresponden a estimaciones obtenidas sobre datos de demostración y no representan una prueba de carga masiva.

---

## 12. Seguridad y concurrencia

### Control de sesión única

Se utilizan transacciones, bloqueo de registros y restricciones únicas en la base de datos para impedir que un usuario mantenga dos sesiones activas simultáneamente.

Prueba realizada con dos solicitudes concurrentes:

| Solicitud | Resultado |
|---|---|
| Inicio de sesión 1 | HTTP 200 |
| Inicio de sesión 2 | HTTP 409 |
| Sesiones activas generadas | 1 |
| Tokens activos generados | 1 |

### Generación concurrente de correos

Se realizaron dos solicitudes simultáneas para registrar usuarios con nombres y apellidos que generan la misma dirección de correo.

| Solicitud | Resultado | Correo generado |
|---|---|---|
| Registro 1 | HTTP 201 | mzambranov@mail.com |
| Registro 2 | HTTP 201 | mzambranov1@mail.com |

La combinación de restricciones únicas y reintentos controlados permite resolver las colisiones sin generar correos duplicados.

### Medidas adicionales

- Validación de permisos desde el servidor.
- Limitación de solicitudes de autenticación.
- Expiración de sesiones.
- Revocación de tokens.
- Bloqueo de cuentas.
- Protección de campos sensibles.
- Respuestas genéricas para solicitudes de recuperación de contraseña.
- Exclusión de archivos privados mediante Git.

---

## 13. Pruebas automatizadas

Las pruebas automatizadas se encuentran en:

```text
backend/tests/
```

Para ejecutarlas:

```bash
cd backend
php artisan test
```

### Resultado obtenido

```text
Tests:    107 passed (609 assertions)
Duration: 5.17s
```

| Indicador | Resultado |
|---|---:|
| Pruebas ejecutadas | 107 |
| Pruebas exitosas | 107 |
| Pruebas fallidas | 0 |
| Assertions | 609 |

### Funcionalidades verificadas

- Inicio y cierre de sesión.
- Bloqueo y desbloqueo de cuentas.
- Control de sesiones activas.
- Expiración y revocación de tokens.
- Recuperación de contraseña.
- Permisos y roles.
- CRUD de usuarios.
- Prevención de duplicados.
- Importación masiva.
- Menú dinámico.
- Dashboard administrativo.
- Información de bienvenida.
- Migraciones y factories.

Las pruebas automatizadas utilizan SQLite en memoria para mantener aislada la base de datos de desarrollo.

Las pruebas de concurrencia, el procedimiento almacenado y los planes de ejecución fueron validados adicionalmente sobre MariaDB.

### Compilación del frontend

Para verificar la compilación del proyecto React:

```bash
cd frontend
npm run build
```

---

## 14. Guía rápida para evaluar el sistema

### Prueba 1. Autenticación

Ingresar con:

```text
Usuario: Admin2026
Contraseña: Prueba@2026
```

Verificar que se muestre la información del usuario y las opciones administrativas.

### Prueba 2. CRUD de usuarios

Ingresar al módulo Usuarios y verificar:

1. Crear un usuario.
2. Consultar su información.
3. Editar sus datos.
4. Buscar y filtrar registros.
5. Utilizar la paginación.
6. Eliminar un usuario de prueba.

### Prueba 3. Roles y permisos

Cerrar sesión e ingresar con:

```text
Usuario: Usuario2026
Contraseña: Prueba@2026
```

Verificar que el usuario común solamente tenga acceso a las funcionalidades autorizadas para su rol.

### Prueba 4. Bloqueo y desbloqueo

1. Cerrar sesión del usuario común.
2. Ingresar una contraseña incorrecta tres veces.
3. Verificar que la cuenta se encuentre bloqueada.
4. Ingresar como administrador.
5. Buscar y desbloquear al usuario.
6. Verificar que pueda iniciar sesión nuevamente.

### Prueba 5. Sesión única

1. Iniciar sesión con un usuario.
2. Abrir una ventana de incógnito.
3. Intentar iniciar sesión con la misma cuenta.
4. Verificar que el sistema rechace la segunda sesión.

### Prueba 6. Importación masiva

1. Ingresar como administrador.
2. Abrir el módulo Usuarios.
3. Seleccionar Importar CSV.
4. Descargar la plantilla.
5. Cargar un archivo con registros válidos e inválidos.
6. Verificar el resumen y los errores por fila.
7. Procesar nuevamente el archivo y comprobar que no se generen duplicados.

### Prueba 7. Recuperación de contraseña

1. Cerrar sesión.
2. Seleccionar la opción de recuperación de contraseña.
3. Ingresar el correo de un usuario de prueba.
4. Consultar el archivo:

```text
backend/storage/logs/laravel.log
```

5. Abrir el enlace de recuperación generado.
6. Registrar una nueva contraseña.
7. Verificar el inicio de sesión con la nueva contraseña.

El envío de correo se encuentra configurado en modo log para facilitar la evaluación sin depender de un servidor SMTP externo.

---

## 15. Instalación y diagnóstico en Linux

En un ambiente Linux, verificar que el usuario encargado de ejecutar PHP tenga permisos de escritura sobre los directorios:

```text
storage/
bootstrap/cache/
```

Para un entorno local donde PHP se ejecuta con el usuario actual:

```bash
chmod -R u+rwX storage bootstrap/cache
```

### Comandos de diagnóstico

Consultar la versión de PHP:

```bash
php -v
```

Consultar la versión de Laravel:

```bash
php artisan --version
```

Consultar las rutas:

```bash
php artisan route:list
```

Consultar el estado de las migraciones:

```bash
php artisan migrate:status
```

Limpiar caché:

```bash
php artisan optimize:clear
```

Consultar los logs:

```bash
tail -f storage/logs/laravel.log
```

En un ambiente productivo se deben configurar HTTPS, credenciales independientes, permisos adecuados y desactivar el modo debug.

---

## 16. Decisiones técnicas y limitaciones

### Decisiones técnicas

- Se seleccionó Laravel por sus herramientas de seguridad, validación, persistencia y pruebas automatizadas.
- Se utilizó React para desarrollar una interfaz modular y reutilizable.
- Se seleccionó MariaDB mediante el controlador MySQL de Laravel.
- Se utilizó Sanctum para gestionar la autenticación mediante tokens.
- Se implementaron transacciones y restricciones únicas para controlar operaciones concurrentes.
- Se seleccionó CSV como formato de importación masiva.
- Se utilizó eliminación lógica para conservar la información histórica.
- Se utilizó SQLite en memoria para aislar las pruebas automatizadas.

### Limitaciones y consideraciones

- El procedimiento almacenado es específico de MySQL/MariaDB. Para SQLite se utiliza una implementación equivalente mediante consultas.
- La auditoría se almacena en la base de datos, sin una pantalla independiente de consulta.
- La recuperación de contraseña utiliza el canal log en desarrollo. Para producción se requiere configurar SMTP y evitar registrar enlaces de recuperación.
- Los tokens se almacenan en el navegador. Para producción se recomienda reforzar la protección contra XSS y evaluar el uso de cookies HttpOnly.
- No se realizaron pruebas de carga masiva.
- No se incluye una suite automatizada de pruebas de extremo a extremo del frontend.
- La solución se entrega para ejecución local, sin despliegue en producción.

---

## 17. Control de versiones

El proyecto fue desarrollado mediante commits incrementales y descriptivos, permitiendo identificar la evolución de cada funcionalidad.

Se excluyen del repositorio:

- Archivos .env privados.
- Dependencias de Composer.
- Dependencias de npm.
- Archivos de logs.
- Archivos generados durante la compilación.

Se incluyen archivos .env.example para facilitar la configuración del entorno.

---

## 18. Autor

**Víctor Cabezas**

Prueba técnica para el cargo de Desarrollador Senior PHP Laravel y React.

**Viamatica**

Diciembre de 2026.