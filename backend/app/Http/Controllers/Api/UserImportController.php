<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ImportUsersRequest;
use App\Services\UserImportService;

class UserImportController extends Controller
{
    public function __construct(
        private UserImportService $userImportService
    ) {}

    public function store(ImportUsersRequest $request)
    {
        $result = $this->userImportService->import(
            $request->file('file'),
            $request->user(),
            $request
        );

        return response()->json([
            'message' => 'Importación finalizada.',
            ...$result,
        ]);
    }
}