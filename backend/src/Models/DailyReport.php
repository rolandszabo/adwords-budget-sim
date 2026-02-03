<?php

declare(strict_types=1);

namespace App\Models;

use DateTimeImmutable;

class DailyReport
{
    private DateTimeImmutable $date;
    private float $maxBudget;
    private float $totalCosts;
    /** @var CostEvent[] */
    private array $costEvents;

    /**
     * @param CostEvent[] $costEvents
     */
    public function __construct(
        DateTimeImmutable $date,
        float $maxBudget,
        float $totalCosts,
        array $costEvents = []
    ) {
        $this->date = $date;
        $this->maxBudget = $maxBudget;
        $this->totalCosts = $totalCosts;
        $this->costEvents = $costEvents;
    }

    public function getDate(): DateTimeImmutable
    {
        return $this->date;
    }

    public function getDateFormatted(): string
    {
        return $this->date->format('d.m.Y');
    }

    public function getMaxBudget(): float
    {
        return $this->maxBudget;
    }

    public function getTotalCosts(): float
    {
        return $this->totalCosts;
    }

    /**
     * @return CostEvent[]
     */
    public function getCostEvents(): array
    {
        return $this->costEvents;
    }

    public function toArray(): array
    {
        return [
            'date' => $this->getDateFormatted(),
            'budget' => $this->maxBudget,
            'costs' => round($this->totalCosts, 2),
        ];
    }
}
