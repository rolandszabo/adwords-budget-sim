<?php

namespace App\Core;

use App\Core\QueryBuilder;
use PDO, PDOException;

class Database extends QueryBuilder
{
    private $connection;

    public function __construct(string $host, string $user, string $password, string $database, int $port = 3306, string $charset = "utf8")
    {
        $dsn = $this->createDSN($host, $port, $database, $charset);
        $options = [
            PDO::ATTR_TIMEOUT => 3600,
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::MYSQL_ATTR_FOUND_ROWS => true,
            PDO::PARAM_STR => true
        ];

        try {
            $this->connection = new \PDO($dsn, $user, $password, $options);
            $this->connection->query("SET NAMES 'utf8'");
        } catch (PDOException $e) {
            throw new PDOException($e->getMessage(), (int)$e->getCode());
        }
    }

    /**
     * @param string $query - example: ->query("SELECT * FROM users WHERE user_id = ?", $userId);
     * @param array $binds - values to bind to ? placeholders
     * @return array|string - [0 => ['user_id' => 1, 'name' => "Roland"], 1 => ['user_id' => 2, 'name' => "Endre"]]
     */
    public function query(string $query, array $binds = [])
    {
        $this->expandArrayBinds($query, $binds);

        try {
            $stmt = $this->connection->prepare($query);
        } catch (\Exception $e) {
            throw new PDOException($e->getMessage(), (int)$e->getCode());
        }

        if (!empty($this->error)) {
            $this->errorMsg();
        }

        try {
            $stmt->execute($binds);
            if (!preg_match("/insert/i", $query)) {
                return $stmt->fetchAll(PDO::FETCH_ASSOC);
            } else {
                return $this->connection->lastInsertId();
            }
        } catch (PDOException $e) {
            throw new PDOException($e->getMessage(), (int)$e->getCode());
        }
    }

    public function startTransaction(): bool
    {
        return $this->connection->beginTransaction();
    }

    public function commit(): bool
    {
        return $this->connection->commit();
    }


    public function rollBack(): bool
    {
        return $this->connection->rollBack();
    }

    /**
     * @param array $query - $db->select(['table' => $table, 'where' => "user_id = ?", 'binds' => [$userId]]);
     * @return array - [0 => ['user_id' => 1, 'name' => "Roland"], 1 => ['user_id' => 2, 'name' => "Endre"]]
     */
    public function select(array $query): array
    {
        $queryArray = $this->initQuery(__FUNCTION__, $query);

        if (!empty($this->error)) {
            $this->errorMsg();
        }

        $stmt = $this->connection->prepare($queryArray['query']);
        try {
            $stmt->execute($queryArray['binds']);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new PDOException($e->getMessage() . ": " . $queryArray['query'], (int)$e->getCode());
        }
    }

    public function insert(array $query, array $values): int
    {
        $queryArray = $this->initQuery(__FUNCTION__, $query, $values);

        if (!empty($this->error)) {
            $this->errorMsg();
        }

        $stmt = $this->connection->prepare($queryArray['query']);

        try {
            $stmt->execute($queryArray['binds']);
        } catch (PDOException $e) {
            if (!isset($query['debug'])) {
                throw new PDOException($e->getMessage(), (int)$e->getCode());
            }
        }

        return $this->connection->lastInsertId();
    }

    public function insertMultiple(array $query, array $values): int
    {
        $queryArray = $this->initQuery(__FUNCTION__, $query, $values);

        if (!empty($this->error)) {
            $this->errorMsg();
        }

        $stmt = $this->connection->prepare($queryArray['query']);

        try {
            $stmt->execute($queryArray['binds']);
        } catch (PDOException $e) {
            if (!isset($query['debug'])) {
                throw new PDOException($e->getMessage(), (int)$e->getCode());
            }
        }

        return $stmt->rowCount();
    }

    public function update(array $query, array $values = []): bool
    {
        $queryArray = $this->initQuery(__FUNCTION__, $query, $values);

        if (!empty($this->error)) {
            $this->errorMsg();
        }

        $stmt = $this->connection->prepare($queryArray['query']);

        try {
            $stmt->execute($queryArray['binds']);
            return (bool)$stmt->rowCount();
        } catch (PDOException $e) {
            throw new PDOException($e->getMessage(), (int)$e->getCode());
        }
    }

    public function delete(array $query): bool
    {
        $queryArray = $this->initQuery(__FUNCTION__, $query);

        $stmt = $this->connection->prepare($queryArray['query']);
        try {
            $stmt->execute($queryArray['binds']);
            return $stmt->rowCount();
        } catch (PDOException $e) {
            throw new PDOException($e->getMessage(), (int)$e->getCode());
        }
    }

    public function errorMsg()
    {
        throw new \RuntimeException('Query builder error: ' . print_r($this->error, true));
    }

    /**
     * Expands array values in binds for IN (?) clauses
     * Converts: "WHERE id IN (?)" with binds [[1,2,3]]
     * To: "WHERE id IN (?,?,?)" with binds [1,2,3]
     */
    private function expandArrayBinds(string &$query, array &$binds): void
    {
        $newBinds = [];
        $offset = 0;

        foreach ($binds as $bind) {
            if (is_array($bind)) {
                $placeholders = str_repeat('?,', count($bind));
                $placeholders = rtrim($placeholders, ',');

                $pos = strpos($query, '?', $offset);
                if ($pos !== false) {
                    $query = substr_replace($query, $placeholders, $pos, 1);
                    $offset = $pos + strlen($placeholders);
                }

                foreach ($bind as $val) {
                    $newBinds[] = $val;
                }
            } else {
                $newBinds[] = $bind;
                $pos = strpos($query, '?', $offset);
                if ($pos !== false) {
                    $offset = $pos + 1;
                }
            }
        }

        $binds = $newBinds;
    }

    private function createDSN(string $host, int $port, string $database, string $charset): string
    {
        $type = "host";
        if (preg_match("/\.sock/", $host)) {
            $type = "unix_socket";
        }

        return "mysql:{$type}={$host};port={$port};dbname={$database};charset={$charset}";
    }
}
