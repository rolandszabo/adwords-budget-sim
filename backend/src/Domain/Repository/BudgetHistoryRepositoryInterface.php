<?php

declare(strict_types=1);

namespace App\Domain\Repository;

use App\Domain\Entity\BudgetHistory;
use App\Domain\Entity\BudgetHistoryValue;

interface BudgetHistoryRepositoryInterface
{
    /**
     * Find all budget histories
     * @return BudgetHistory[]
     */
    public function findAll(): array;

    /**
     * Find budget history by ID
     */
    public function findById(int $id): ?BudgetHistory;

    /**
     * Save (insert or update) budget history
     */
    public function save(BudgetHistory $history): BudgetHistory;

    /**
     * Delete budget history by ID
     */
    public function delete(int $id): bool;

    /**
     * Find all values for a budget history
     * @return BudgetHistoryValue[]
     */
    public function findValuesByHistoryId(int $historyId): array;

    /**
     * Save single budget history value
     */
    public function saveValue(BudgetHistoryValue $value): BudgetHistoryValue;

    /**
     * Save multiple budget history values
     * @param BudgetHistoryValue[] $values
     */
    public function saveValues(array $values): void;

    /**
     * Delete all values for a budget history
     */
    public function deleteValuesByHistoryId(int $historyId): bool;
}
