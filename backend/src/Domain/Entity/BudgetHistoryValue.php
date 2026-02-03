<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\ValueObject\Money;
use DateTimeImmutable;

class BudgetHistoryValue
{
    private ?int $id;
    private int $budgetHistoryId;
    private DateTimeImmutable $changeDateTime;
    private Money $budgetAmount;
    private DateTimeImmutable $createdAt;

    public function __construct(
        int $budgetHistoryId,
        DateTimeImmutable $changeDateTime,
        Money $budgetAmount,
        ?int $id = null,
        ?DateTimeImmutable $createdAt = null
    ) {
        $this->id = $id;
        $this->budgetHistoryId = $budgetHistoryId;
        $this->changeDateTime = $changeDateTime;
        $this->budgetAmount = $budgetAmount;
        $this->createdAt = $createdAt ?? new DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(int $id): void
    {
        $this->id = $id;
    }

    public function getBudgetHistoryId(): int
    {
        return $this->budgetHistoryId;
    }

    public function getChangeDateTime(): DateTimeImmutable
    {
        return $this->changeDateTime;
    }

    public function getBudgetAmount(): Money
    {
        return $this->budgetAmount;
    }

    public function getCreatedAt(): DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function toArray(): array
    {
        return [
            'value_id' => $this->id,
            'budget_history_id' => $this->budgetHistoryId,
            'change_datetime' => $this->changeDateTime->format('Y-m-d H:i:s'),
            'budget_amount' => $this->budgetAmount->getAmount(),
            'created_at' => $this->createdAt->format('Y-m-d H:i:s'),
        ];
    }
}
