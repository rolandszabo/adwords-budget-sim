<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\BudgetChange;
use DateTimeImmutable;

class BudgetHistoryParser
{
    /**
     * Parse budget history from an array of @BudgetHistoryValue's
     *
     * @param array $data
     * @return BudgetChange[]
     */
    public function parseFromObject(array $data): array
    {
        $budgetChanges = [];

        foreach ($data as $entry) {
            $dateTime = DateTimeImmutable::createFromFormat(
                'd.m.Y H:i',
                $entry->getChangeDateTime()->format('d.m.Y H:i')
            );
            if ($dateTime === false) {
                throw new \InvalidArgumentException(
                    sprintf('Invalid date/time format: %s', $entry->getChangeDateTime()->format('d.m.Y H:i'))
                );
            }
            $budgetChanges[] = new BudgetChange($dateTime, (float)$entry->getBudgetAmount()->getAmount());
        }

        return $budgetChanges;
    }
}
