<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence;

use App\Core\Database;
use App\Domain\Entity\BudgetHistory;
use App\Domain\Entity\BudgetHistoryValue;
use App\Domain\Repository\BudgetHistoryRepositoryInterface;
use App\Domain\ValueObject\DateRange;
use App\Domain\ValueObject\Money;
use DateTimeImmutable;

class MySQLBudgetHistoryRepository implements BudgetHistoryRepositoryInterface
{
    private const TABLE_HISTORY = 'budget_history';
    private const TABLE_VALUES = 'budget_history_values';

    private Database $db;

    public function __construct(Database $db)
    {
        $this->db = $db;
    }

    /**
     * SELECT all budget histories from database
     * @return BudgetHistory[]
     */
    public function findAll(): array
    {
        // Using Database::select() method for SELECT queries
        $rows = $this->db->select([
            'table' => self::TABLE_HISTORY,
            'fields' => ['history_id', 'name', 'start_date', 'end_date', 'created_at', 'updated_at'],
            'order' => 'created_at DESC'
        ]);

        return array_map([$this, 'hydrateHistory'], $rows);
    }

    /**
     * SELECT single budget history by ID from database
     */
    public function findById(int $id): ?BudgetHistory
    {
        // Using Database::select() method with WHERE clause
        $rows = $this->db->select([
            'table' => self::TABLE_HISTORY,
            'fields' => ['history_id', 'name', 'start_date', 'end_date', 'created_at', 'updated_at'],
            'where' => 'history_id = ?',
            'binds' => [$id],
            'limit' => 1
        ]);

        if (empty($rows)) {
            return null;
        }

        return $this->hydrateHistory($rows[0]);
    }

    /**
     * INSERT or UPDATE budget history in database
     */
    public function save(BudgetHistory $history): BudgetHistory
    {
        $data = [
            'name' => $history->getName(),
            'start_date' => $history->getStartDate()->format('Y-m-d'),
            'end_date' => $history->getEndDate()->format('Y-m-d'),
        ];

        if ($history->getId() === null) {
            // Using Database::insert() method for INSERT queries
            $id = $this->db->insert(
                ['table' => self::TABLE_HISTORY],
                $data
            );
            $history->setId($id);
        } else {
            // Using Database::update() method for UPDATE queries
            $this->db->update(
                [
                    'table' => self::TABLE_HISTORY,
                    'where' => 'history_id = ?',
                    'binds' => [$history->getId()]
                ],
                $data
            );
        }

        return $history;
    }

    /**
     * DELETE budget history from database (cascades to values)
     */
    public function delete(int $id): bool
    {
        // Using Database::delete() method for DELETE queries
        return $this->db->delete([
            'table' => self::TABLE_HISTORY,
            'where' => 'history_id = ?',
            'binds' => [$id]
        ]);
    }

    /**
     * SELECT all values for a budget history from database
     * @return BudgetHistoryValue[]
     */
    public function findValuesByHistoryId(int $historyId): array
    {
        // Using Database::select() method for SELECT queries
        $rows = $this->db->select([
            'table' => self::TABLE_VALUES,
            'fields' => ['value_id', 'budget_history_id', 'change_datetime', 'budget_amount', 'created_at'],
            'where' => 'budget_history_id = ?',
            'binds' => [$historyId],
            'order' => 'change_datetime ASC'
        ]);

        return array_map([$this, 'hydrateValue'], $rows);
    }

    /**
     * INSERT single budget history value into database
     */
    public function saveValue(BudgetHistoryValue $value): BudgetHistoryValue
    {
        // Using Database::insert() method for INSERT queries
        $id = $this->db->insert(
            ['table' => self::TABLE_VALUES],
            [
                'budget_history_id' => $value->getBudgetHistoryId(),
                'change_datetime' => $value->getChangeDateTime()->format('Y-m-d H:i:s'),
                'budget_amount' => $value->getBudgetAmount()->getAmount(),
            ]
        );
        $value->setId($id);

        return $value;
    }

    /**
     * INSERT multiple budget history values into database with transaction
     * @param BudgetHistoryValue[] $values
     */
    public function saveValues(array $values): void
    {
        if (empty($values)) {
            return;
        }

        // Using Database transaction methods
        $this->db->startTransaction();

        try {
            foreach ($values as $value) {
                $this->saveValue($value);
            }
            $this->db->commit();
        } catch (\Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * DELETE all values for a budget history from database
     */
    public function deleteValuesByHistoryId(int $historyId): bool
    {
        // Using Database::delete() method for DELETE queries
        return $this->db->delete([
            'table' => self::TABLE_VALUES,
            'where' => 'budget_history_id = ?',
            'binds' => [$historyId]
        ]);
    }

    /**
     * Hydrate BudgetHistory entity from database row
     */
    private function hydrateHistory(array $row): BudgetHistory
    {
        return new BudgetHistory(
            $row['name'],
            new DateRange(
                new DateTimeImmutable($row['start_date']),
                new DateTimeImmutable($row['end_date'])
            ),
            (int)$row['history_id'],
            new DateTimeImmutable($row['created_at']),
            new DateTimeImmutable($row['updated_at'])
        );
    }

    /**
     * Hydrate BudgetHistoryValue entity from database row
     */
    private function hydrateValue(array $row): BudgetHistoryValue
    {
        return new BudgetHistoryValue(
            (int)$row['budget_history_id'],
            new DateTimeImmutable($row['change_datetime']),
            new Money((float)$row['budget_amount']),
            (int)$row['value_id'],
            new DateTimeImmutable($row['created_at'])
        );
    }
}
