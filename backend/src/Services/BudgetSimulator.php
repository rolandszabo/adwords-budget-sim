<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\BudgetChange;
use App\Models\CostEvent;
use App\Models\DailyReport;
use DateTimeImmutable;
use DateInterval;
use DatePeriod;

class BudgetSimulator
{
    private const MAX_COST_EVENTS_PER_DAY = 10;
    private const DAILY_BUDGET_MULTIPLIER = 2;

    /** @var BudgetChange[] */
    private array $budgetHistory = [];

    /** @var CostEvent[] */
    private array $generatedCosts = [];

    /** @var DailyReport[] */
    private array $dailyReports = [];

    /**
     * @param BudgetChange[] $budgetHistory
     */
    public function __construct(array $budgetHistory = [])
    {
        $this->setBudgetHistory($budgetHistory);
    }

    /**
     * @param BudgetChange[] $budgetHistory
     */
    public function setBudgetHistory(array $budgetHistory): void
    {
        usort($budgetHistory, fn(BudgetChange $a, BudgetChange $b) =>
            $a->getDateTime() <=> $b->getDateTime()
        );
        $this->budgetHistory = $budgetHistory;
    }

    /**
     * Run the simulation for the given period
     */
    public function simulate(DateTimeImmutable $startDate, DateTimeImmutable $endDate): void
    {
        $this->generatedCosts = [];
        $this->dailyReports = [];

        $period = new DatePeriod(
            $startDate->setTime(0, 0),
            new DateInterval('P1D'),
            $endDate->setTime(23, 59, 59)
        );

        $monthlyMaxBudgets = $this->calculateMonthlyMaxBudgets($startDate, $endDate);
        $monthlyCosts = [];

        foreach ($period as $date) {
            $monthKey = $date->format('Y-m');

            if (!isset($monthlyCosts[$monthKey])) {
                $monthlyCosts[$monthKey] = 0.0;
            }

            $dailyReport = $this->simulateDay(
                $date,
                    $monthlyMaxBudgets[$monthKey] ?? 0,
                $monthlyCosts[$monthKey]
            );

            $monthlyCosts[$monthKey] += $dailyReport->getTotalCosts();
            $this->dailyReports[] = $dailyReport;
        }
    }

    /**
     * Simulate a single day's cost generation
     */
    private function simulateDay(
        DateTimeImmutable $date,
        float $monthlyBudgetLimit,
        float $currentMonthlyCost
    ): DailyReport {
        $dailyCostEvents = [];
        $dailyTotalCost = 0.0;
        $maxBudgetForDay = $this->getMaxBudgetForDay($date);

        if ($maxBudgetForDay <= 0) {
            return new DailyReport($date, 0, 0, []);
        }

        $numberOfEvents = random_int(0, self::MAX_COST_EVENTS_PER_DAY);
        $eventTimes = $this->generateRandomTimes($date, $numberOfEvents);


        foreach ($eventTimes as $eventTime) {
            $currentBudget = $this->getBudgetAtTime($eventTime);

            if ($currentBudget <= 0) {
                continue;
            }

            $maxDailyCost = $currentBudget * self::DAILY_BUDGET_MULTIPLIER;
            $remainingDailyBudget = $maxDailyCost - $dailyTotalCost;
            $remainingMonthlyBudget = $monthlyBudgetLimit - $currentMonthlyCost - $dailyTotalCost;
            $maxPossibleCost = min($remainingDailyBudget, $remainingMonthlyBudget);
            if ($maxPossibleCost <= 0) {
                continue;
            }
            $cost = $this->generateRandomCost($maxPossibleCost);

            if ($cost > 0) {
                $costEvent = new CostEvent($eventTime, $cost);
                $dailyCostEvents[] = $costEvent;
                $this->generatedCosts[] = $costEvent;
                $dailyTotalCost += $cost;
            }
        }

        return new DailyReport($date, $maxBudgetForDay, $dailyTotalCost, $dailyCostEvents);
    }

    /**
     * Get the budget set at a specific time
     */
    private function getBudgetAtTime(DateTimeImmutable $time): float
    {
        $currentBudget = 0.0;

        foreach ($this->budgetHistory as $change) {
            if ($change->getDateTime() <= $time) {
                $currentBudget = $change->getAmount();
            } else {
                break;
            }
        }

        return $currentBudget;
    }

    /**
     * Get the maximum budget set during a specific day
     */
    private function getMaxBudgetForDay(DateTimeImmutable $date): float
    {
        $dayStart = $date->setTime(0, 0);
        $dayEnd = $date->setTime(23, 59, 59);

        $budgetAtDayStart = $this->getBudgetAtTime($dayStart);
        $maxBudget = $budgetAtDayStart;

        foreach ($this->budgetHistory as $change) {
            if ($change->getDateTime() >= $dayStart && $change->getDateTime() <= $dayEnd) {
                $maxBudget = max($maxBudget, $change->getAmount());
            }
        }

        return $maxBudget;
    }

    /**
     * Calculate the sum of maximum budgets for each day in each month
     */
    private function calculateMonthlyMaxBudgets(
        DateTimeImmutable $startDate,
        DateTimeImmutable $endDate
    ): array {
        $monthlyMaxBudgets = [];

        $period = new DatePeriod(
            $startDate->setTime(0, 0),
            new DateInterval('P1D'),
            $endDate->setTime(23, 59, 59)
        );

        foreach ($period as $date) {
            $monthKey = $date->format('Y-m');
            $maxBudgetForDay = $this->getMaxBudgetForDay($date);

            if (!isset($monthlyMaxBudgets[$monthKey])) {
                $monthlyMaxBudgets[$monthKey] = 0.0;
            }

            $monthlyMaxBudgets[$monthKey] += $maxBudgetForDay;
        }

        return $monthlyMaxBudgets;
    }

    /**
     * Generate random times throughout the day
     * @return DateTimeImmutable[]
     */
    private function generateRandomTimes(DateTimeImmutable $date, int $count): array
    {
        $times = [];

        for ($i = 0; $i < $count; $i++) {
            $hour = random_int(0, 23);
            $minute = random_int(0, 59);
            $times[] = $date->setTime($hour, $minute);
        }

        usort($times, fn(DateTimeImmutable $a, DateTimeImmutable $b) => $a <=> $b);

        return $times;
    }

    /**
     * Generate a random cost amount
     */
    private function generateRandomCost(float $maxAmount): float
    {
        if ($maxAmount < 0.01) {
            return 0.0;
        }

        $maxDecimal = (int)($maxAmount * 100);
        if ($maxDecimal < 1) {
            return 0.0;
        }

        $cost = random_int(1, $maxDecimal) / 100;
        return round(min($cost, $maxAmount), 2);
    }

    /**
     * @return DailyReport[]
     */
    public function getDailyReports(): array
    {
        return $this->dailyReports;
    }

    /**
     * @return CostEvent[]
     */
    public function getGeneratedCosts(): array
    {
        return $this->generatedCosts;
    }

    /**
     * Get costs grouped by date
     * @return array<string, CostEvent[]>
     */
    public function getCostsGroupedByDate(): array
    {
        $grouped = [];

        foreach ($this->generatedCosts as $cost) {
            $dateKey = $cost->getDate();
            if (!isset($grouped[$dateKey])) {
                $grouped[$dateKey] = [];
            }
            $grouped[$dateKey][] = $cost;
        }

        return $grouped;
    }

    /**
     * Format the generated costs for output
     */
    public function formatCostsOutput(): string
    {
        $output = "";
        $grouped = $this->getCostsGroupedByDate();

        foreach ($this->dailyReports as $report) {
            $dateKey = $report->getDate()->format('Y-m-d');
            $dateFormatted = $report->getDateFormatted();

            if (isset($grouped[$dateKey]) && count($grouped[$dateKey]) > 0) {
                $costStrings = array_map(
                    fn(CostEvent $c) => sprintf('%.2f (%s)', $c->getAmount(), $c->getTime()),
                    $grouped[$dateKey]
                );
                $output .= sprintf("%s: %s\n", $dateFormatted, implode('; ', $costStrings));
            } else {
                $output .= sprintf("%s: 0\n", $dateFormatted);
            }
        }

        return $output;
    }

    /**
     * Format the daily history report for output
     */
    public function formatDailyHistoryReport(): string
    {
        $output = "Daily History Report\n";
        $output .= str_repeat('-', 40) . "\n";
        $output .= sprintf("%-12s | %-8s | %s\n", 'Date', 'Budget', 'Costs');
        $output .= str_repeat('-', 40) . "\n";

        foreach ($this->dailyReports as $report) {
            $output .= sprintf(
                "%-12s | %-8.2f | %.2f\n",
                $report->getDateFormatted(),
                $report->getMaxBudget(),
                $report->getTotalCosts()
            );
        }

        return $output;
    }

    /**
     * Get the results as an array
     */
    public function getResultsArray(): array
    {
        return [
            'costs' => array_map(fn(CostEvent $c) => [
                'date' => $c->getDateTime()->format('d.m.Y'),
                'time' => $c->getTime(),
                'amount' => round($c->getAmount(), 2),
            ], $this->generatedCosts),
            'dailyReports' => array_map(fn(DailyReport $r) => $r->toArray(), $this->dailyReports),
        ];
    }
}
