<?php

namespace App\Services;

use App\Http\Requests\StoreUserRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class UserImportService
{
    private const COLUMNS = [
        'first_name',
        'second_name',
        'first_last_name',
        'second_last_name',
        'identification',
        'birth_date',
        'username',
        'password',
    ];

    public function __construct(
        private UserService $userService
    ) {}

    public function import(
        UploadedFile $file,
        User $actor,
        ?Request $request = null
    ): array {

        // Solo usuarios autorizados pueden importar.
        Gate::forUser($actor)->authorize('create', User::class);

        $result = [
            'total' => 0,
            'imported' => 0,
            'failed' => 0,
            'errors' => [],
        ];

        $handle = fopen($file->getRealPath(), 'r');

        if ($handle === false) {
            throw ValidationException::withMessages([
                'file' => ['No se pudo leer el archivo CSV.'],
            ]);
        }

        try {

            // Leer encabezados.
            $headers = fgetcsv($handle, 0, ',', '"', '');

            if ($headers === false) {
                throw ValidationException::withMessages([
                    'file' => ['El archivo CSV está vacío.'],
                ]);
            }

            // Eliminar BOM generado por Excel.
            $headers[0] = preg_replace(
                '/^\xEF\xBB\xBF/',
                '',
                $headers[0]
            );

            $headers = array_map('trim', $headers);

            // Validar estructura del archivo.
            if (
                count($headers) !== count(self::COLUMNS)
                || array_diff(self::COLUMNS, $headers)
                || array_diff($headers, self::COLUMNS)
            ) {
                throw ValidationException::withMessages([
                    'file' => ['Los encabezados del CSV no son válidos.'],
                ]);
            }

            // Reutilizar las reglas del registro individual.
            $storeRequest = new StoreUserRequest();

            $rules = $storeRequest->rules();
            $messages = $storeRequest->messages();

            $rowNumber = 1;

            while (
                ($row = fgetcsv($handle, 0, ',', '"', '')) !== false
            ) {

                $rowNumber++;

                // Ignorar filas vacías.
                if ($row === [null]) {
                    continue;
                }

                $result['total']++;

                if (count($row) !== count($headers)) {

                    $result['failed']++;

                    $result['errors'][] = [
                        'row' => $rowNumber,
                        'message' => 'Cantidad de columnas incorrecta.',
                    ];

                    continue;
                }

                $data = array_combine($headers, $row);

                // Normalizar los datos sin modificar la contraseña.
                foreach ($data as $key => $value) {

                    if ($key !== 'password') {
                        $value = trim($value);
                    }

                    $data[$key] = $value === '' ? null : $value;
                }

                // El CSV no requiere una columna de confirmación.
                $data['password_confirmation'] = $data['password'];

                try {

                    // Validar cada registro.
                    $validator = Validator::make(
                        $data,
                        $rules,
                        $messages
                    );

                    $validated = $validator->validate();

                    // Reutilizar el servicio de creación existente.
                    $this->userService->create(
                        $validated,
                        $actor,
                        $request
                    );

                    $result['imported']++;

                } catch (ValidationException $e) {

                    $result['failed']++;

                    $result['errors'][] = [
                        'row' => $rowNumber,
                        'message' => $e->validator->errors()->first(),
                        'fields' => $e->errors(),
                    ];
                }
            }

        } finally {

            fclose($handle);
        }

        return $result;
    }
}