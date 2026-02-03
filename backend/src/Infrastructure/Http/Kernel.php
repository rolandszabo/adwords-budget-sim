<?php

declare(strict_types=1);

namespace App\Infrastructure\Http;

use App\Core\Database;
use App\Infrastructure\Http\Controller\BudgetHistoryController;
use App\Infrastructure\Http\Controller\HealthController;
use App\Infrastructure\Http\Controller\SimulationController;
use App\Infrastructure\Http\Router\Router;
use App\Infrastructure\Persistence\MySQLBudgetHistoryRepository;
use App\Services\BudgetHistoryService;
use App\Services\CsvParserService;

class Kernel
{
    private Router $router;
    private array $config;
    private ?Database $db = null;

    public function __construct(array $config)
    {
        $this->config = $config;
        $this->router = new Router();
        $this->registerRoutes();
        $this->registerContainer();
    }

    public function handle(): void
    {
        $this->sendCorsHeaders();

        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit;
        }

        header('Content-Type: application/json');

        $method = $_SERVER['REQUEST_METHOD'];
        $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $uri = preg_replace('#^/api#', '', $uri);

        try {
            $result = $this->router->handle($method, $uri);
            echo json_encode($result['data']);
        } catch (\RuntimeException $e) {
            $code = $e->getCode() ?: 500;
            http_response_code($code);
            echo json_encode(['error' => $e->getMessage()]);
        } catch (\Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }

    private function registerRoutes(): void
    {
        // Health
        $this->router->get('/health', HealthController::class, 'check');

        // Budget History
        $this->router->get('/budget-history', BudgetHistoryController::class, 'index');
        $this->router->get('/budget-history/{id}', BudgetHistoryController::class, 'show');
        $this->router->get('/budget-history/{id}/values', BudgetHistoryController::class, 'values');
        $this->router->post('/budget-history', BudgetHistoryController::class, 'store');
        $this->router->post('/budget-history/upload', BudgetHistoryController::class, 'upload');
        $this->router->delete('/budget-history/{id}', BudgetHistoryController::class, 'destroy');

        // Simulation
        $this->router->post('/simulate', SimulationController::class, 'simulate');
    }

    private function registerContainer(): void
    {
        $this->router->setContainer([
            BudgetHistoryController::class => fn() => new BudgetHistoryController(
                new BudgetHistoryService(
                    new MySQLBudgetHistoryRepository($this->getDatabase())
                ),
                new CsvParserService()
            ),
            HealthController::class => fn() => new HealthController(),
            SimulationController::class => fn() => new SimulationController(
                new BudgetHistoryService(
                    new MySQLBudgetHistoryRepository($this->getDatabase())
                )
            ),
        ]);
    }

    private function getDatabase(): Database
    {
        if ($this->db === null) {
            $dbConfig = $this->config['database'];
            $this->db = new Database(
                $dbConfig['host'],
                $dbConfig['user'],
                $dbConfig['password'],
                $dbConfig['database'],
                $dbConfig['port'],
                $dbConfig['charset']
            );
        }

        return $this->db;
    }

    private function sendCorsHeaders(): void
    {
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
    }
}
