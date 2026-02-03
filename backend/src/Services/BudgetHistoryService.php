<?php

declare(strict_types=1);

namespace App\Services;

use App\Domain\Entity\BudgetHistory;
use App\Domain\Entity\BudgetHistoryValue;
use App\Domain\Repository\BudgetHistoryRepositoryInterface;
use App\Domain\ValueObject\DateRange;
use App\Domain\ValueObject\Money;
use DateTimeImmutable;

class BudgetHistoryService
{
    private BudgetHistoryRepositoryInterface $repository;

    public function __construct(BudgetHistoryRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    /**
     * @return BudgetHistory[]
     */
    public function getAllHistories(): array
    {
        return $this->repository->findAll();
    }

    public function getHistoryById(int $id): ?BudgetHistory
    {
        return $this->repository->findById($id);
    }

    /**
     * @return BudgetHistoryValue[]
     */
    public function getValuesByHistoryId(int $historyId): array
    {
        return $this->repository->findValuesByHistoryId($historyId);
    }

    public function createHistory(
        ?string $name,
        string $startDate,
        string $endDate,
        array $values = []
    ): BudgetHistory {
        $history = new BudgetHistory(
            $name,
            new DateRange(
                new DateTimeImmutable($startDate),
                new DateTimeImmutable($endDate)
            )
        );

        $history = $this->repository->save($history);

        if (!empty($values)) {
            $valueEntities = [];
            foreach ($values as $value) {
                $valueEntities[] = new BudgetHistoryValue(
                    $history->getId(),
                    new DateTimeImmutable($value['datetime']),
                    new Money((float)$value['amount'])
                );
            }
            $this->repository->saveValues($valueEntities);
        }

        return $history;
    }

    public function deleteHistory(int $id): bool
    {
        return $this->repository->delete($id);
    }

    /**
     * Create history from CSV data
     * @param array $csvData Array of ['date' => '...', 'time' => '...', 'budget' => ...]
     */
    public function createFromCsvData(?string $name, array $csvData): BudgetHistory
    {
        if (empty($csvData)) {
            throw new \InvalidArgumentException('CSV data cannot be empty');
        }

        // Parse dates to find range
        $dates = [];
        $values = [];

        foreach ($csvData as $row) {
            $datetime = DateTimeImmutable::createFromFormat(
                'd.m.Y H:i',
                $row['date'] . ' ' . $row['time']
            );

            if ($datetime === false) {
                throw new \InvalidArgumentException(
                    sprintf('Invalid date/time format: %s %s', $row['date'], $row['time'])
                );
            }

            $dates[] = $datetime;
            $values[] = [
                'datetime' => $datetime->format('Y-m-d H:i:s'),
                'amount' => (float)$row['budget']
            ];
        }

        $startDate = min($dates)->format('Y-m-d');
        $endDate = max($dates)->modify('+3 months')->format('Y-m-d');

        return $this->createHistory($name, $startDate, $endDate, $values);
    }
}
