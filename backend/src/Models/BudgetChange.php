<?php

declare(strict_types=1);

namespace App\Models;

use DateTimeImmutable;

class BudgetChange
{
    private DateTimeImmutable $dateTime;
    private float $amount;

    public function __construct(DateTimeImmutable $dateTime, float $amount)
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Budget amount cannot be negative');
        }

        $this->dateTime = $dateTime;
        $this->amount = $amount;
    }

    public function getDateTime(): DateTimeImmutable
    {
        return $this->dateTime;
    }

    public function getAmount(): float
    {
        return $this->amount;
    }

    public function getDate(): string
    {
        return $this->dateTime->format('Y-m-d');
    }

    public function getTime(): string
    {
        return $this->dateTime->format('H:i');
    }
}
