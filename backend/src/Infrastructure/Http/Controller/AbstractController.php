<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Controller;

abstract class AbstractController
{
    protected function json(mixed $data, int $statusCode = 200): array
    {
        http_response_code($statusCode);
        return ['data' => $data, 'status' => $statusCode];
    }

    protected function success(mixed $data = null, int $statusCode = 200): array
    {
        return $this->json($data, $statusCode);
    }

    protected function error(string $message, int $statusCode = 400): array
    {
        return $this->json(['error' => $message], $statusCode);
    }

    protected function notFound(string $message = 'Resource not found'): array
    {
        return $this->error($message, 404);
    }

    protected function getJsonInput(): array
    {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \InvalidArgumentException('Invalid JSON input');
        }

        return $data ?? [];
    }

}
