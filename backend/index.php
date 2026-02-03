<?php

    declare(strict_types=1);

    require_once __DIR__ . '/autoload.php';

    use App\Infrastructure\Http\Kernel;

    $config = require __DIR__ . '/config.php';

    $kernel = new Kernel($config);
    $kernel->handle();
