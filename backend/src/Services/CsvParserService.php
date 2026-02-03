<?php

declare(strict_types=1);

namespace App\Services;

use InvalidArgumentException;

class CsvParserService
{
    /**
     * Parse CSV file content into array of budget changes
     * Expected columns: date, time, budget
     *
     * @param string $filePath Path to the CSV file
     * @return array Array of ['date' => '...', 'time' => '...', 'budget' => ...]
     * @throws InvalidArgumentException
     */
    public function parseFile(string $filePath): array
    {
        if (!file_exists($filePath)) {
            throw new InvalidArgumentException('File not found');
        }

        $handle = fopen($filePath, 'r');
        if ($handle === false) {
            throw new InvalidArgumentException('Could not open file');
        }

        $data = [];
        $headers = null;
        $lineNumber = 0;

        while (($row = fgetcsv($handle)) !== false) {
            $lineNumber++;

            // Skip empty rows
            if (empty($row) || (count($row) === 1 && empty($row[0]))) {
                continue;
            }

            // First row is headers
            if ($headers === null) {
                $headers = array_map('strtolower', array_map('trim', $row));
                $this->validateHeaders($headers);
                continue;
            }

            // Parse data row
            $rowData = $this->parseRow($headers, $row, $lineNumber);
            if ($rowData !== null) {
                $data[] = $rowData;
            }
        }

        fclose($handle);

        if (empty($data)) {
            throw new InvalidArgumentException('No valid data rows found in CSV');
        }

        return $data;
    }

    /**
     * Parse CSV content string
     */
    public function parseContent(string $content): array
    {
        $tempFile = tempnam(sys_get_temp_dir(), 'csv_');
        file_put_contents($tempFile, $content);

        try {
            return $this->parseFile($tempFile);
        } finally {
            unlink($tempFile);
        }
    }

    /**
     * Validate CSV headers
     */
    private function validateHeaders(array $headers): void
    {
        $required = ['date', 'time', 'budget'];

        foreach ($required as $column) {
            if (!in_array($column, $headers)) {
                throw new InvalidArgumentException(
                    sprintf('Missing required column: %s. Expected columns: date, time, budget', $column)
                );
            }
        }
    }

    /**
     * Parse a single CSV row
     */
    private function parseRow(array $headers, array $row, int $lineNumber): ?array
    {
        if (count($row) < count($headers)) {
            return null; // Skip incomplete rows
        }

        $data = array_combine($headers, array_map('trim', $row));

        // Validate date format (DD.MM.YYYY)
        if (!preg_match('/^\d{2}\.\d{2}\.\d{4}$/', $data['date'])) {
            throw new InvalidArgumentException(
                sprintf('Invalid date format on line %d: %s. Expected DD.MM.YYYY', $lineNumber, $data['date'])
            );
        }

        // Validate time format (HH:MM)
        if (!preg_match('/^\d{1,2}:\d{2}$/', $data['time'])) {
            throw new InvalidArgumentException(
                sprintf('Invalid time format on line %d: %s. Expected HH:MM', $lineNumber, $data['time'])
            );
        }

        // Validate budget is numeric
        if (!is_numeric($data['budget'])) {
            throw new InvalidArgumentException(
                sprintf('Invalid budget value on line %d: %s. Expected numeric value', $lineNumber, $data['budget'])
            );
        }

        return [
            'date' => $data['date'],
            'time' => $data['time'],
            'budget' => (float) $data['budget']
        ];
    }
}
