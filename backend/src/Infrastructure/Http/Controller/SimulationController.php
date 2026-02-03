<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Controller;

use App\Services\BudgetHistoryParser;
use App\Services\BudgetHistoryService;
use App\Services\BudgetSimulator;
use DateTimeImmutable;

class SimulationController extends AbstractController
{
    private BudgetHistoryService $service;

    public function __construct(BudgetHistoryService $budgetHistoryService) {
        $this->service = $budgetHistoryService;
    }

    /**
     * @throws \DateMalformedStringException
     */
    public function simulate(): array
    {
        $input = $this->getJsonInput();

        if (empty($input)) {
            return $this->error('Invalid JSON input');
        }

        if (empty($input['historyId'])) {
            return $this->error('Missing History ID, please select.');
        }

        $budgetHistory = $this->service->getHistoryById((int)$input['historyId']);

        if (empty($budgetHistory)) {
            return $this->error('History not found');
        }

        $budgetHistoryValues = $this->service->getValuesByHistoryId((int)$input['historyId']);

        if (empty($budgetHistoryValues)) {
            return $this->error('No valid budget changes found');
        }


        $startDateFromInput = !empty($input['startDate']) ? new DateTimeImmutable($input['startDate']) : null;
        $endDateFromInput = !empty($input['endDate']) ? new DateTimeImmutable($input['endDate']) : null;

        if ($startDateFromInput && $endDateFromInput && $endDateFromInput <= $startDateFromInput) {
            return $this->error('Start date must be before end date');
        }

        $startDate = $startDateFromInput ?? new DateTimeImmutable($budgetHistoryValues[0]->getChangeDateTime()->format('Y-m-d'));
        $endDate = $endDateFromInput ?? new DateTimeImmutable($budgetHistoryValues[count($budgetHistoryValues) -1]->getChangeDateTime()->format('Y-m-d'));

        $parser = new BudgetHistoryParser();
        $budgetChanges = $parser->parseFromObject($budgetHistoryValues);

        $simulator = new BudgetSimulator($budgetChanges);
        $simulator->simulate($startDate, $endDate);

        return $this->success([
            'json' => $simulator->getResultsArray(),
            'costText' => $simulator->formatCostsOutput()
        ]);
    }
}
