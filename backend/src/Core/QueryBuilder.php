<?php

namespace App\Core;

class QueryBuilder
{
    public $error = [];

    protected function initQuery(string $type, array $query, array $values = []): array
    {
        $queryType = in_array(strtolower($type), ['select', 'insert', 'insertmultiple', 'update', 'delete']) ? strtoupper($type) : "";

        if (!$queryType) {
            throw new \RuntimeException("Invalid query type: {$type}");
        }

        $params = func_get_args();
        $query = call_user_func_array([$this, 'buildQuery'], $params);

        return $query;
    }

    protected function buildQuery(string $type, array $query, array $values = []): array
    {
        if (!in_array(strtolower($type), ['select', 'insert', 'insertmultiple', 'update', 'delete'])) {
            throw new \RuntimeException("Invalid query type: {$type}");
        }

        $queryBinds = [];
        if (isset($query['table'])) {

            switch (strtoupper($type)) {
                case 'SELECT' :
                    $queryString = "SELECT \n";

                    if (!empty($query['fields'])) {
                        if (is_array($query['fields'])) {
                            $queryString .= implode(", ", $query['fields']);
                        } else {
                            $queryString .= $query['fields'];
                        }
                    } else {
                        $queryString .= "* ";
                    }

                    $queryString .= "\n";

                    $queryString .= (isset($query['database'])) ? " FROM \n`{$query['database']}`.{$query['table']} \n" : " FROM {$query['table']} \n";

                    $where = $this->buildWhere($query['where'] ?? "", $query['binds'] ?? []);

                    if (isset($where['binds'])) {
                        $query['binds'] = $where['binds'];
                    }


                    if (empty($where['error'])) {
                        $queryString .= $where['query'];
                    } else {
                        $this->error[] = $where['error'];
                    }

                    if (isset($query['order'])) {
                        $queryString .= " ORDER BY " . $query['order'];
                    }

                    if (isset($query['limit'])) {
                        $queryString .= " LIMIT " . $query['limit'];
                    }

                    if (isset($query['offset'])) {
                        $queryString .= " OFFSET " . $query['offset'];
                    }

                    if (isset($query['binds'])) {
                        $queryBinds = array_merge($queryBinds, $query['binds']);
                    }

                    break;
                case 'INSERT' :
                    $queryString = "INSERT INTO";
                    $queryString .= (isset($query['database'])) ? " `{$query['database']}`.{$query['table']} \n" : " {$query['table']} \n";

                    if (isset($values['table']) && isset($values['where'])) {
                        $selectQuery = $this->buildQuery('SELECT', $values);
                        $queryString .= " (" . $selectQuery['query'] . ")";
                        $queryBinds = array_merge($queryBinds, $selectQuery['binds']);
                    } else {
                        $queryValues = $this->buildValues($values);
                        $queryString .= $queryValues['query'];
                        $queryBinds = array_merge($queryBinds, $queryValues['binds']);
                    }

                    if (!empty($query['on_duplicate'])) {
                        $queryString .= " ON DUPLICATE KEY UPDATE";
                        foreach ($query['on_duplicate'] as $valueKey => $value) {
                            $queryString .= " {$valueKey} = ?, ";
                            $queryBinds[] = $value;
                        }
                        $queryString = substr($queryString, 0, -2);
                    }

                    break;

                case 'INSERTMULTIPLE':
                    $queryString = "INSERT INTO";
                    $queryString .= (isset($query['database'])) ? " `{$query['database']}`.{$query['table']} \n" : " {$query['table']} \n";

                    if (isset($values['table']) && isset($values['where'])) {
                        $selectQuery = $this->buildQuery('SELECT', $values);
                        $queryString .= " (" . $selectQuery['query'] . ")";
                        $queryBinds = array_merge($queryBinds, $selectQuery['binds']);
                    } else {
                        foreach ($values as $k => $value) {
                            $skipKeys = true;
                            if ($k == 0) {
                                $skipKeys = false;
                            }
                            $queryValues = $this->buildValues($value, $skipKeys);
                            $queryStringArray[] = $queryValues['query'];
                            $queryBinds = array_merge($queryBinds, $queryValues['binds']);
                        }
                        $queryString .= implode(',', $queryStringArray);
                    }

                    if (!empty($query['on_duplicate'])) {
                        $queryString .= " ON DUPLICATE KEY UPDATE";
                        foreach ($query['on_duplicate'] as $valueKey => $value) {
                            $queryString .= " {$valueKey} = VALUES({$value}), ";
                        }

                        $queryString = substr($queryString, 0, -2);
                    }
                    break;
                case 'UPDATE' :
                    $queryString = "UPDATE";
                    $queryString .= (isset($query['database'])) ? " `{$query['database']}`.{$query['table']} \n" : " {$query['table']} \n";
                    $queryString .= " SET";

                    if (!empty($values)) {
                        foreach ($values as $valueKey => $value) {
                            $queryString .= " {$valueKey} = ?, ";
                            $queryBinds[] = $value;
                        }
                        $queryString = substr($queryString, 0, -2);
                    }

                    $where = $this->buildWhere($query['where'] ?? "", $query['binds'] ?? []);
                    if (!count($where['error'])) {
                        $queryString .= $where['query'];
                    } else {
                        $this->error[] = $where['error'];
                    }

                    if (isset($query['binds'])) {
                        $queryBinds = array_merge($queryBinds, $query['binds']);
                    }


                    break;
                case 'DELETE' :
                    $queryString = "DELETE FROM ";
                    $queryString .= (isset($query['database'])) ? " `{$query['database']}`.{$query['table']} \n" : " {$query['table']} \n";

                    $where = $this->buildWhere($query['where'] ?? "", $query['binds'] ?? []);
                    if (!count($where['error'])) {
                        $queryString .= $where['query'];
                    } else {
                        $this->error[] = $where['error'];
                    }


                    if (isset($query['binds'])) {
                        $queryBinds = array_merge($queryBinds, $query['binds']);
                    }
                    break;
            }
        }

        $this->updateBinds($queryBinds);

        if (isset($query['debug'])) {
            var_dump($query, $queryString, $queryBinds);
        }

        return ['query' => $queryString, 'binds' => $queryBinds];
    }

    protected function buildWhere($where, array $binds): array
    {
        $queryString = " WHERE TRUE ";
        $ret = $queryError = [];

        if (is_array($where)) {
            $where = implode(' AND ', $where);
        }

        if (!empty($where)) {
            [$where, $queryError] = $this->updateInArray($where, $binds);
            $queryString .= " AND " . $where;
        }

        $ret['query'] = $queryString;

        $this->updateBinds($binds);

        $bindNumber = substr_count($queryString, "?");

        if ($bindNumber && !empty($binds)) {
            if (count($binds) < $bindNumber) {
                $queryError[] = ["categories" => "binds", "msg" => "Too few binds - WHERE: {$where}, BINDS: " . print_r($binds, true)];
            }
        } else if ($bindNumber && empty($binds)) {
            $queryError[] = ['categories' => "binds", 'msg' => "No binds passed"];
        }

        $ret['error'] = $queryError;

        return $ret;
    }

    public function updateInArray(string $where, array $binds): array
    {
        $queryError = [];
        $pattern = "/(`?.*`?)\s(in|not in)\s(\(\?\))/iU";
        if (preg_match_all($pattern, $where, $m)) {

            $bindCount = 0;
            $results = count($m[0]);

            $specialBinds = array_filter($binds, function ($a) {
                if (is_array($a)) return $a;
            });

            $specialBinds = array_values($specialBinds);

            for ($i = 0; $i < $results; $i++) {

                if (is_array($specialBinds[$i])) {
                    $bindCount++;
                    $where = preg_replace(preg_quote("/{$m[0][$i]}/"), "{$m[1][$i]} {$m[2][$i]} (" . substr(str_repeat("?, ", count($specialBinds[$i])), 0, -2) . ")", $where, 1);
                }
            }

            if ($bindCount < $results) {
                $queryError[] = ['categories' => "binds", 'msg' => "Too few array in bind"];
            }
        }

        return [$where, $queryError];
    }

    protected function buildValues(array $values, bool $skipBeforeValues = false): array
    {
        $binds = [];
        $queryString = "";

        if (isset($values[0])) {
            foreach ($values as $valueKey => $value) {
                $queryValues = $this->buildValues($value, $valueKey > 0 ? true : false);
                $queryString .= $queryValues['query'] . ",";
                $binds = array_merge($binds, $queryValues['binds']);
            }
            $queryString = substr($queryString, 0, -1);
        } else {
            $insertString = "";
            if (!$skipBeforeValues) {
                $insertString .= "(";
                foreach ($values as $k => $v) {
                    $binds[] = $v;
                    $insertString .= "`{$k}`, ";
                }
                $insertString = substr($insertString, 0, -2);

                $insertString .= ") VALUES";
            } else {
                $binds = array_merge($binds, array_values($values));
            }

            $insertString .= " (";
            $insertString .= str_repeat("?, ", count($values));
            $insertString = substr($insertString, 0, -2);
            $insertString .= ")";

            $queryString .= $insertString;
        }

        return ['query' => $queryString, 'binds' => $binds];
    }

    protected function updateBinds(&$binds)
    {
        $tBinds = $binds;

        $binds = [];

        foreach ($tBinds as $bindKey => $bindValue) {
            if (is_array($bindValue)) {
                foreach ($bindValue as $value) {
                    $binds[] = $value;
                }
            } else {
                $binds[] = $bindValue;
            }
        }
    }
}
