<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Controller;

class HealthController extends AbstractController
{
    public function check(): array
    {
        return $this->success([
            'status' => 'ok',
            'timestamp' => date('Y-m-d H:i:s'),
            'version' => '1.0.0',
        ]);
    }
}
