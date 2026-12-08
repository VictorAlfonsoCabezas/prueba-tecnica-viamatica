<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Inyectar el servicio de usuarios.
     */
    public function __construct(
        private UserService $userService
    ) {}

    /**
     * Listar usuarios con paginación y filtros.
     */
    public function index(Request $request)
    {
        // Solo los administradores pueden listar usuarios.
        Gate::authorize('viewAny', User::class);

        // Validar los parámetros de búsqueda.
        $filters = $request->validate([

            'search' => [
                'nullable',
                'string',
                'max:100',
            ],

            'status' => [
                'nullable',
                Rule::in([
                    'ACTIVE',
                    'LOCKED',
                    'INACTIVE',
                ]),
            ],

            'sort_by' => [
                'nullable',
                Rule::in([
                    'id',
                    'name',
                    'username',
                    'email',
                    'status',
                    'created_at',
                ]),
            ],

            'sort_direction' => [
                'nullable',
                Rule::in(['asc', 'desc']),
            ],

            'per_page' => [
                'nullable',
                'integer',
                'min:1',
                'max:100',
            ],

            'page' => [
                'nullable',
                'integer',
                'min:1',
            ],
        ]);

        // Cargar las relaciones mediante Eager Loading.
        $query = User::with(['person', 'roles'])

            // Excluir las cuentas administrativas.
            ->whereDoesntHave('roles', function ($query) {

                $query->where('roles.name', 'ADMIN');
            });

        // Aplicar búsqueda general.
        if (!empty($filters['search'])) {

            $search = $filters['search'];

            $query->where(function ($query) use ($search) {

                $query->where('name', 'like', "%{$search}%")

                    ->orWhere('username', 'like', "%{$search}%")

                    ->orWhere('email', 'like', "%{$search}%")

                    ->orWhereHas(
                        'person',
                        function ($query) use ($search) {

                            $query->where(
                                'identification',
                                'like',
                                "%{$search}%"
                            );
                        }
                    );
            });
        }

        // Filtrar por estado.
        if (!empty($filters['status'])) {

            $query->where(
                'status',
                $filters['status']
            );
        }

        // Aplicar ordenamiento seguro.
        $sortBy = $filters['sort_by'] ?? 'id';

        $sortDirection =
            $filters['sort_direction'] ?? 'desc';

        $query->orderBy($sortBy, $sortDirection);

        // Orden secundario para una paginación estable.
        if ($sortBy !== 'id') {
            $query->orderBy('id');
        }

        // Aplicar paginación desde la base de datos.
        $users = $query->paginate(
            $filters['per_page'] ?? 10
        )->withQueryString();

        // Retornar colección de recursos.
        return UserResource::collection($users);
    }

    /**
     * Crear un usuario.
     */
    public function store(StoreUserRequest $request)
    {
        // El Form Request ya validó los datos.
        $user = $this->userService->create(
            $request->validated(),
            $request->user(),
            $request
        );

        // Retornar HTTP 201 Created.
        return (new UserResource($user))
            ->additional([
                'message' => 'Usuario creado correctamente.',
            ])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Consultar un usuario específico.
     */
    public function show(User $user)
    {
        // Verificar permisos de consulta.
        Gate::authorize('view', $user);

        return new UserResource(
            $user->load(['person', 'roles'])
        );
    }

    /**
     * Actualizar un usuario.
     */
    public function update(
        UpdateUserRequest $request,
        User $user
    ) {

        $updatedUser = $this->userService->update(
            $user,
            $request->validated(),
            $request->user(),
            $request
        );

        return (new UserResource($updatedUser))
            ->additional([
                'message' => 'Usuario actualizado correctamente.',
            ]);
    }

    /**
     * Eliminar lógicamente un usuario.
     */
    public function destroy(
        Request $request,
        User $user
    ) {

        $this->userService->delete(
            $user,
            $request->user(),
            $request
        );

        return response()->json([
            'message' => 'Usuario eliminado correctamente.',
        ], 200);
    }

    /**
     * Desbloquear una cuenta de usuario.
     *
     * PATCH /api/users/{user}/unlock
     */
    public function unlock(
        Request $request,
        User $user
    ) {

        // Delegar las reglas de negocio al servicio.
        $updatedUser = $this->userService->unlock(
            $user,
            $request->user(),
            $request
        );

        // Retornar los datos actualizados del usuario.
        return (new UserResource($updatedUser))
            ->additional([
                'message' => 'Cuenta desbloqueada correctamente.',
            ]);
    }
}
