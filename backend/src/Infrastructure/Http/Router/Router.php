<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Router;

class Router
{
    private array $routes = [];
    private array $container = [];

    public function register(string $method, string $pattern, string $controller, string $action): self
    {
        $this->routes[] = [
            'method' => strtoupper($method),
            'pattern' => $this->convertPatternToRegex($pattern),
            'controller' => $controller,
            'action' => $action,
        ];

        return $this;
    }

    public function get(string $pattern, string $controller, string $action): self
    {
        return $this->register('GET', $pattern, $controller, $action);
    }

    public function post(string $pattern, string $controller, string $action): self
    {
        return $this->register('POST', $pattern, $controller, $action);
    }

    public function put(string $pattern, string $controller, string $action): self
    {
        return $this->register('PUT', $pattern, $controller, $action);
    }

    public function delete(string $pattern, string $controller, string $action): self
    {
        return $this->register('DELETE', $pattern, $controller, $action);
    }

    public function setContainer(array $container): void
    {
        $this->container = $container;
    }

    public function dispatch(string $method, string $uri): ?array
    {
        $method = strtoupper($method);

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }

            if (preg_match($route['pattern'], $uri, $matches)) {
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);

                return [
                    'controller' => $route['controller'],
                    'action' => $route['action'],
                    'params' => $params,
                ];
            }
        }

        return null;
    }

    public function handle(string $method, string $uri): mixed
    {
        $route = $this->dispatch($method, $uri);

        if ($route === null) {
            throw new \RuntimeException('Route not found', 404);
        }

        $controllerClass = $route['controller'];
        $action = $route['action'];
        $params = $route['params'];

        if (!class_exists($controllerClass)) {
            throw new \RuntimeException("Controller not found: {$controllerClass}", 500);
        }

        $controller = $this->resolveController($controllerClass);

        if (!method_exists($controller, $action)) {
            throw new \RuntimeException("Action not found: {$action}", 500);
        }

        return $controller->$action(...array_values($params));
    }

    private function resolveController(string $controllerClass): object
    {
        if (isset($this->container[$controllerClass])) {
            $factory = $this->container[$controllerClass];
            return $factory();
        }

        return new $controllerClass();
    }

    private function convertPatternToRegex(string $pattern): string
    {
        $regex = preg_replace('/\{(\w+)\}/', '(?P<$1>[^/]+)', $pattern);
        return '#^' . $regex . '$#';
    }
}
