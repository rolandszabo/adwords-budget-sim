<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\ValueObject\DateRange;
use DateTimeImmutable;

class BudgetHistory
{
    private ?int $id;
    private ?string $name;
    private DateRange $dateRange;
    private DateTimeImmutable $createdAt;
    private DateTimeImmutable $updatedAt;
    public function __construct(
        ?string $name,
        DateRange $dateRange,
        ?int $id = null,
        ?DateTimeImmutable $createdAt = null,
        ?DateTimeImmutable $updatedAt = null
    ) {
        $this->id = $id;
        $this->name = $name;
        $this->dateRange = $dateRange;
        $this->createdAt = $createdAt ?? new DateTimeImmutable();
        $this->updatedAt = $updatedAt ?? new DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(int $id): void
    {
        $this->id = $id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function getDateRange(): DateRange
    {
        return $this->dateRange;
    }

    public function getStartDate(): DateTimeImmutable
    {
        return $this->dateRange->getStartDate();
    }

    public function getEndDate(): DateTimeImmutable
    {
        return $this->dateRange->getEndDate();
    }

    public function getCreatedAt(): DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function toArray(): array
    {
        return [
            'history_id' => $this->id,
            'name' => $this->name,
            'start_date' => $this->dateRange->getStartDate()->format('Y-m-d'),
            'end_date' => $this->dateRange->getEndDate()->format('Y-m-d'),
            'created_at' => $this->createdAt->format('Y-m-d H:i:s'),
            'updated_at' => $this->updatedAt->format('Y-m-d H:i:s'),
        ];
    }
}
