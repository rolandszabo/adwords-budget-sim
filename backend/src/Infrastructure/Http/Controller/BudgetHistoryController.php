<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Controller;

use App\Services\BudgetHistoryService;
use App\Services\CsvParserService;

class BudgetHistoryController extends AbstractController
{
    private BudgetHistoryService $service;
    private CsvParserService $csvParser;

    public function __construct(BudgetHistoryService $service, CsvParserService $csvParser)
    {
        $this->service = $service;
        $this->csvParser = $csvParser;
    }

    public function index(): array
    {
        $histories = $this->service->getAllHistories();

        return $this->success(
            array_map(fn($h) => $h->toArray(), $histories)
        );
    }

    public function show(string $id): array
    {
        $history = $this->service->getHistoryById((int)$id);

        if ($history === null) {
            return $this->notFound('Budget history not found');
        }

        return $this->success($history->toArray());
    }

    public function values(string $id): array
    {
        $values = $this->service->getValuesByHistoryId((int)$id);

        return $this->success(
            array_map(fn($v) => $v->toArray(), $values)
        );
    }

    public function store(): array
    {
        $input = $this->getJsonInput();

        if (isset($input['csv_data'])) {
            $history = $this->service->createFromCsvData(
                $input['name'] ?? null,
                $input['csv_data']
            );
        } else {
            if (!isset($input['start_date']) || !isset($input['end_date'])) {
                return $this->error('Missing required fields: start_date, end_date');
            }

            $history = $this->service->createHistory(
                $input['name'] ?? null,
                $input['start_date'],
                $input['end_date'],
                $input['values'] ?? []
            );
        }

        return $this->success($history->toArray(), 201);
    }

    /**
     * Handle CSV file upload
     */
    public function upload(): array
    {
        // Check if file was uploaded
        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            $errorMessages = [
                UPLOAD_ERR_INI_SIZE => 'File exceeds upload_max_filesize',
                UPLOAD_ERR_FORM_SIZE => 'File exceeds MAX_FILE_SIZE',
                UPLOAD_ERR_PARTIAL => 'File was only partially uploaded',
                UPLOAD_ERR_NO_FILE => 'No file was uploaded',
                UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
                UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
                UPLOAD_ERR_EXTENSION => 'A PHP extension stopped the file upload',
            ];
            $errorCode = $_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE;
            return $this->error($errorMessages[$errorCode] ?? 'File upload failed', 400);
        }

        $file = $_FILES['file'];
        $name = $_POST['name'] ?? 'Uploaded CSV';

        // Validate file extension
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if ($extension !== 'csv') {
            return $this->error('Only CSV files are allowed', 400);
        }

        // Validate MIME type
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        $allowedMimes = ['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel'];
        if (!in_array($mimeType, $allowedMimes)) {
            return $this->error('Invalid file type. Only CSV files are allowed', 400);
        }

        // Validate file size (max 5MB)
        $maxSize = 5 * 1024 * 1024;
        if ($file['size'] > $maxSize) {
            return $this->error('File size exceeds maximum allowed (5MB)', 400);
        }

        try {
            // Parse CSV file
            $csvData = $this->csvParser->parseFile($file['tmp_name']);

            // Create budget history from CSV data
            $history = $this->service->createFromCsvData($name, $csvData);

            return $this->success([
                'history_id' => $history->getId(),
                'name' => $history->getName(),
                'start_date' => $history->getStartDate()->format('Y-m-d'),
                'end_date' => $history->getEndDate()->format('Y-m-d'),
                'values_count' => count($csvData),
                'message' => 'CSV uploaded and processed successfully'
            ], 201);

        } catch (\InvalidArgumentException $e) {
            return $this->error('CSV parsing error: ' . $e->getMessage(), 400);
        } catch (\Exception $e) {
            return $this->error('Failed to process CSV: ' . $e->getMessage(), 500);
        }
    }

    public function destroy(string $id): array
    {
        $deleted = $this->service->deleteHistory((int)$id);

        if (!$deleted) {
            return $this->notFound('Budget history not found');
        }

        return $this->success(['deleted' => true]);
    }
}
