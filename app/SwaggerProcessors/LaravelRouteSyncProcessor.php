<?php

namespace App\SwaggerProcessors;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Routing\Route as LaravelRoute;
use Illuminate\Support\Facades\Route;
use OpenApi\Analysis;
use OpenApi\Annotations as OA;
use OpenApi\Generator;
use ReflectionMethod;
use ReflectionNamedType;

class LaravelRouteSyncProcessor
{
    private const TAG_DESCRIPTIONS = [
        'Auth' => 'Authentication, login, OTP, and password endpoints',
        'Student Auth' => 'Student portal authentication and OTP endpoints',
        'Users' => 'User management',
        'Roles' => 'Role management',
        'Permissions' => 'Permission management',
        'Institutions' => 'Institution and organization profile management',
        'Departments' => 'Department management',
        'Streams' => 'Course / Class / Stream management',
        'Sessions' => 'Academic session management',
        'Subjects' => 'Subjects, subject groups, and categories',
        'Students' => 'Student profile, directory, and services management',
        'Staff' => 'Staff management and invitations',
        'Admission' => 'Admission heads, fee structures, applications, promotion, and readmission',
        'Public Admission' => 'Public online admission portal endpoints',
        'Fees' => 'Fee types, ledgers, overrides, dues, reminders, and fee payments',
        'Payments' => 'Payment gateway callbacks and transactions',
        'Expense' => 'Expense categories, budgets, and expenses',
        'Attendance' => 'Student and class attendance management',
        'Timetable' => 'Timetables, rooms, templates, and substitutions',
        'Transport' => 'Transport routes, stops, vehicles, drivers, fuel, and assignments',
        'Hostel' => 'Hostels, rooms, allocations, mess plans, and complaints',
        'Inventory' => 'Inventory categories, items, vendors, stock, and sales',
        'Library' => 'Library books, copies, issues, returns, and fines',
        'Payroll & HR' => 'Salary components, staff salary structures, and payroll runs',
        'Leave' => 'Leave types, requests, and holiday management',
        'Certificates' => 'Certificate heads and certificate applications',
        'ID Cards' => 'ID card templates, generation, and verification',
        'Gate Security' => 'Gate passes and visitor security',
        'Doubt Forum' => 'Student-teacher doubt forum',
        'Guardian' => 'Guardian account linking and active student switching',
        'Student Portal' => 'Student dashboard, profile, notices, and transactions',
        'Website' => 'Website builder, sliders, news, tickers, and galleries',
        'Public' => 'Public website data, notices, and contact endpoints',
        'Grievances' => 'Contacts, feedback, and grievance management',
        'Support' => 'Support tickets and helpdesk',
        'Communications' => 'SMS/WhatsApp communications and webhooks',
        'Reports' => 'Academic, financial, and administrative reports',
        'Analytics' => 'Dashboard and admission analytics',
        'Settings' => 'System settings, branding, and audit logs',
        'R2 Storage' => 'Cloudflare R2 file upload and signed URL endpoints',
        'Workflows' => 'Approval workflows',
    ];

    public function __invoke(Analysis $analysis): void
    {
        $openApi = $analysis->openapi;
        if (!$openApi instanceof OA\OpenApi) {
            return;
        }

        if ($openApi->paths === Generator::UNDEFINED || !is_array($openApi->paths)) {
            $openApi->paths = [];
        }

        $pathMap = [];
        $existingOperationIds = [];
        foreach ($openApi->paths as $pathItem) {
            if (!$pathItem instanceof OA\PathItem || $pathItem->path === Generator::UNDEFINED) {
                continue;
            }
            $normalized = $this->normalizePath($pathItem->path);
            $pathMap[$normalized] = $pathItem;

            foreach (['get', 'post', 'put', 'patch', 'delete', 'options', 'head'] as $m) {
                $op = $pathItem->{$m};
                if ($op instanceof OA\Operation) {
                    if ($op->operationId !== Generator::UNDEFINED) {
                        $existingOperationIds[$op->operationId] = true;
                    }
                    $this->enrichExistingOperation($op, $m, $pathItem->path);
                }
            }
        }

        $usedTags = [];
        if ($openApi->tags !== Generator::UNDEFINED && is_array($openApi->tags)) {
            foreach ($openApi->tags as $t) {
                if ($t instanceof OA\Tag && $t->name !== Generator::UNDEFINED) {
                    $usedTags[$t->name] = $t;
                }
            }
        }

        foreach (Route::getRoutes() as $route) {
            if (!$route instanceof LaravelRoute) {
                continue;
            }

            $rawUri = '/' . ltrim($route->uri(), '/');
            if (!str_starts_with($rawUri, '/api/v1')) {
                continue;
            }

            $relPath = substr($rawUri, strlen('/api/v1'));
            if ($relPath === '' || $relPath === false) {
                $relPath = '/';
            }

            $openApiPath = preg_replace('/\{([^}?]+)\?\}/', '{$1}', $relPath);
            $normPath = $this->normalizePath($openApiPath);

            $methods = array_values(array_filter(
                $route->methods(),
                fn (string $m) => !in_array($m, ['HEAD', 'OPTIONS'], true)
            ));

            foreach ($methods as $httpMethod) {
                $methodLower = strtolower($httpMethod);
                $existingPathItem = $pathMap[$normPath] ?? null;

                if ($existingPathItem instanceof OA\PathItem) {
                    $existingOp = $existingPathItem->{$methodLower} ?? Generator::UNDEFINED;
                    if ($existingOp !== Generator::UNDEFINED && $existingOp instanceof OA\Operation) {
                        if (is_array($existingOp->tags)) {
                            foreach ($existingOp->tags as $tagName) {
                                if (!isset($usedTags[$tagName])) {
                                    $usedTags[$tagName] = new OA\Tag([
                                        'name' => $tagName,
                                        'description' => self::TAG_DESCRIPTIONS[$tagName] ?? "{$tagName} endpoints",
                                    ]);
                                }
                            }
                        }
                        continue;
                    }
                }

                $tag = $this->resolveTag($openApiPath, $route->getActionName());
                if (!isset($usedTags[$tag])) {
                    $usedTags[$tag] = new OA\Tag([
                        'name' => $tag,
                        'description' => self::TAG_DESCRIPTIONS[$tag] ?? "{$tag} endpoints",
                    ]);
                }

                $opData = $this->buildOperation(
                    $route,
                    $openApiPath,
                    $methodLower,
                    $tag,
                    $existingOperationIds
                );

                if (!$existingPathItem instanceof OA\PathItem) {
                    $existingPathItem = new OA\PathItem(['path' => $openApiPath]);
                    $openApi->paths[] = $existingPathItem;
                    $pathMap[$normPath] = $existingPathItem;
                }

                $existingPathItem->{$methodLower} = $opData;
            }
        }

        ksort($usedTags);
        $openApi->tags = array_values($usedTags);
    }

    private function enrichExistingOperation(OA\Operation $op, string $methodLower, string $path): void
    {
        if ($op->parameters !== Generator::UNDEFINED && is_array($op->parameters)) {
            foreach ($op->parameters as $param) {
                if ($param instanceof OA\Parameter && $param->example === Generator::UNDEFINED) {
                    $param->example = $this->guessExampleValue((string) $param->name, 'string');
                }
            }
        }

        if ($op->requestBody instanceof OA\RequestBody) {
            if (is_array($op->requestBody->content)) {
                foreach ($op->requestBody->content as $mediaType) {
                    if ($mediaType instanceof OA\MediaType && $mediaType->schema instanceof OA\Schema) {
                        $this->enrichSchemaExamples($mediaType->schema);
                    }
                }
            }
            if (is_array($op->requestBody->_unmerged)) {
                foreach ($op->requestBody->_unmerged as $unmerged) {
                    if ($unmerged instanceof OA\Schema) {
                        $this->enrichSchemaExamples($unmerged);
                    }
                }
            }
        }

        if ($op->responses !== Generator::UNDEFINED && is_array($op->responses)) {
            foreach ($op->responses as $resp) {
                if ($resp instanceof OA\Response && $resp->content === Generator::UNDEFINED && empty($resp->_unmerged)) {
                    $code = (int) $resp->response;
                    if ($code >= 200 && $code < 300) {
                        $resp->content = [
                            new OA\MediaType([
                                'mediaType' => 'application/json',
                                'schema' => new OA\Schema([
                                    'type' => 'object',
                                    'example' => [
                                        'success' => true,
                                        'message' => (string) ($resp->description !== Generator::UNDEFINED ? $resp->description : 'Success'),
                                        'data' => new \stdClass(),
                                    ],
                                ]),
                            ]),
                        ];
                    }
                }
            }
        }
    }

    private function enrichSchemaExamples(OA\Schema $schema): void
    {
        if (!is_array($schema->properties)) {
            return;
        }
        foreach ($schema->properties as $prop) {
            if (!$prop instanceof OA\Property) {
                continue;
            }
            if ($prop->example === Generator::UNDEFINED) {
                $type = $prop->type !== Generator::UNDEFINED ? (string) $prop->type : 'string';
                $format = $prop->format !== Generator::UNDEFINED ? (string) $prop->format : null;
                $enum = is_array($prop->enum) ? $prop->enum : null;
                $prop->example = $this->guessExampleValue((string) $prop->property, $type, $format, $enum);
            }
            if ($prop->type === 'object' && is_array($prop->properties)) {
                $this->enrichSchemaExamples($prop);
            }
        }
    }

    private function normalizePath(string $path): string
    {
        return preg_replace('/\{[^}]+\}/', '{}', '/' . trim($path, '/'));
    }

    private function buildOperation(
        LaravelRoute $route,
        string $openApiPath,
        string $methodLower,
        string $tag,
        array &$existingOperationIds
    ): OA\Operation {
        $action = $route->getActionName();
        $controllerMethod = str_contains($action, '@') ? explode('@', $action)[1] : null;
        $controllerClass = str_contains($action, '@') ? explode('@', $action)[0] : null;

        [$summary, $description, $validationRules, $queryFields, $bodyFallbackFields] =
            $this->inspectControllerAction($controllerClass, $controllerMethod);

        if (!$summary) {
            $summary = $this->humanizeAction($methodLower, $openApiPath, $controllerMethod);
        }

        $baseOpId = $methodLower . '_' . trim(preg_replace('/[^a-zA-Z0-9]+/', '_', $openApiPath), '_');
        $opId = $baseOpId;
        $suffix = 2;
        while (isset($existingOperationIds[$opId])) {
            $opId = $baseOpId . '_' . $suffix;
            $suffix++;
        }
        $existingOperationIds[$opId] = true;

        $parameters = [];
        $seenParams = [];
        if (preg_match_all('/\{([^}]+)\}/', $openApiPath, $matches)) {
            foreach ($matches[1] as $paramName) {
                $isInt = $paramName === 'id' || str_ends_with($paramName, '_id') || str_ends_with($paramName, 'Id');
                $type = $isInt ? 'integer' : 'string';
                $parameters[] = new OA\Parameter([
                    'name' => $paramName,
                    'in' => 'path',
                    'required' => true,
                    'description' => ucwords(str_replace('_', ' ', $paramName)),
                    'example' => $this->guessExampleValue($paramName, $type),
                    'schema' => new OA\Schema(['type' => $type]),
                ]);
                $seenParams[$paramName] = true;
            }
        }

        if ($methodLower === 'get') {
            if (in_array($controllerMethod, ['index', 'getStudents', 'candidates', 'listExams', 'listStaff'], true)) {
                foreach (['page' => 'integer', 'per_page' => 'integer', 'search' => 'string'] as $qName => $qType) {
                    if (!isset($seenParams[$qName])) {
                        $parameters[] = new OA\Parameter([
                            'name' => $qName,
                            'in' => 'query',
                            'required' => false,
                            'description' => ucwords(str_replace('_', ' ', $qName)),
                            'example' => $this->guessExampleValue($qName, $qType),
                            'schema' => new OA\Schema(['type' => $qType]),
                        ]);
                        $seenParams[$qName] = true;
                    }
                }
            }

            foreach ($queryFields as $qField) {
                if (isset($seenParams[$qField])) {
                    continue;
                }
                $qType = $this->guessTypeFromName($qField);
                $parameters[] = new OA\Parameter([
                    'name' => $qField,
                    'in' => 'query',
                    'required' => false,
                    'description' => ucwords(str_replace('_', ' ', $qField)) . ' filter',
                    'example' => $this->guessExampleValue($qField, $qType),
                    'schema' => new OA\Schema(['type' => $qType]),
                ]);
                $seenParams[$qField] = true;
            }
        }

        $requestBody = Generator::UNDEFINED;
        if (in_array($methodLower, ['post', 'put', 'patch'], true)) {
            $effectiveRules = $validationRules;
            if (empty($effectiveRules) && !empty($bodyFallbackFields)) {
                foreach ($bodyFallbackFields as $f) {
                    $effectiveRules[$f] = $this->guessTypeFromName($f);
                }
            }
            if (!empty($effectiveRules)) {
                $requestBody = $this->buildRequestBodyFromRules($effectiveRules);
            }
        }

        $isPublic = $this->isPublicRoute($route, $openApiPath);
        $successCode = ($methodLower === 'post' && $controllerMethod === 'store') ? 201 : 200;
        $successPayload = $this->buildSuccessExample($methodLower, $controllerMethod, $summary);

        $responses = [
            new OA\Response([
                'response' => $successCode,
                'description' => $summary . ' - Success',
                'content' => [
                    new OA\MediaType([
                        'mediaType' => 'application/json',
                        'schema' => new OA\Schema([
                            'type' => 'object',
                            'example' => $successPayload,
                        ]),
                    ]),
                ],
            ]),
        ];

        if (!$isPublic) {
            $responses[] = new OA\Response([
                'response' => 401,
                'description' => 'Unauthenticated',
                'content' => [
                    new OA\MediaType([
                        'mediaType' => 'application/json',
                        'schema' => new OA\Schema([
                            'type' => 'object',
                            'example' => ['success' => false, 'message' => 'Unauthenticated.', 'errors' => null],
                        ]),
                    ]),
                ],
            ]);
            $responses[] = new OA\Response([
                'response' => 403,
                'description' => 'Forbidden',
                'content' => [
                    new OA\MediaType([
                        'mediaType' => 'application/json',
                        'schema' => new OA\Schema([
                            'type' => 'object',
                            'example' => ['success' => false, 'message' => 'Forbidden. Insufficient permissions.', 'errors' => null],
                        ]),
                    ]),
                ],
            ]);
        }

        if (in_array($methodLower, ['post', 'put', 'patch'], true)) {
            $firstField = !empty($validationRules) ? array_key_first($validationRules) : 'field';
            $responses[] = new OA\Response([
                'response' => 422,
                'description' => 'Validation error',
                'content' => [
                    new OA\MediaType([
                        'mediaType' => 'application/json',
                        'schema' => new OA\Schema([
                            'type' => 'object',
                            'example' => [
                                'success' => false,
                                'message' => 'The given data was invalid.',
                                'errors' => [$firstField => ["The {$firstField} field is invalid."]],
                            ],
                        ]),
                    ]),
                ],
            ]);
        }

        $config = [
            'path' => $openApiPath,
            'operationId' => $opId,
            'summary' => $summary,
            'tags' => [$tag],
            'responses' => $responses,
        ];

        if ($description) {
            $config['description'] = $description;
        }
        if (!empty($parameters)) {
            $config['parameters'] = $parameters;
        }
        if ($requestBody !== Generator::UNDEFINED) {
            $config['requestBody'] = $requestBody;
        }
        if (!$isPublic) {
            $config['security'] = [['cookieAuth' => []]];
        }

        return match ($methodLower) {
            'post' => new OA\Post($config),
            'put' => new OA\Put($config),
            'patch' => new OA\Patch($config),
            'delete' => new OA\Delete($config),
            default => new OA\Get($config),
        };
    }

    /**
     * @return array{0: ?string, 1: ?string, 2: array<string, string>, 3: list<string>, 4: list<string>}
     */
    private function inspectControllerAction(?string $controllerClass, ?string $method): array
    {
        if (!$controllerClass || !$method || !class_exists($controllerClass) || !method_exists($controllerClass, $method)) {
            return [null, null, [], [], []];
        }

        try {
            $ref = new ReflectionMethod($controllerClass, $method);
            $doc = $ref->getDocComment();
            $summary = null;
            $description = null;

            if ($doc) {
                $lines = preg_split('/\R/', $doc);
                $textLines = [];
                foreach ($lines as $line) {
                    $clean = trim(preg_replace('/^\s*\/?\*+\/?\s?/', '', $line));
                    if ($clean === '' || str_starts_with($clean, '@')) {
                        continue;
                    }
                    $textLines[] = $clean;
                }
                if (!empty($textLines)) {
                    $summary = rtrim($textLines[0], '.');
                    if (count($textLines) > 1) {
                        $description = implode(' ', array_slice($textLines, 1));
                    }
                }
            }

            $rules = [];
            foreach ($ref->getParameters() as $param) {
                $type = $param->getType();
                if ($type instanceof ReflectionNamedType && !$type->isBuiltin()) {
                    $typeName = $type->getName();
                    if (is_subclass_of($typeName, FormRequest::class) && method_exists($typeName, 'rules')) {
                        $rules = $this->extractRulesFromFileMethod($typeName, 'rules');
                        break;
                    }
                }
            }

            if (empty($rules)) {
                $rules = $this->extractRulesFromFileMethod($controllerClass, $method);
            }

            [$queryFields, $bodyFallbackFields] = $this->extractRequestFieldAccess($controllerClass, $method);

            return [$summary, $description, $rules, $queryFields, $bodyFallbackFields];
        } catch (\Throwable) {
            return [null, null, [], [], []];
        }
    }

    /**
     * Extracts both string-style ('a|b') and array-style (['a', 'b']) Laravel validation rules.
     *
     * @return array<string, string>
     */
    private function extractRulesFromFileMethod(string $className, string $methodName): array
    {
        try {
            $ref = new ReflectionMethod($className, $methodName);
            $file = $ref->getFileName();
            if (!$file || !is_readable($file)) {
                return [];
            }

            $lines = file($file);
            if (!$lines) {
                return [];
            }

            $slice = implode('', array_slice($lines, $ref->getStartLine() - 1, $ref->getEndLine() - $ref->getStartLine() + 1));
            $rules = [];

            // 1. String rules: 'field' => 'required|string|max:255'
            if (preg_match_all("/['\"]([a-zA-Z0-9_.*]+)['\"]\s*=>\s*['\"]([^'\"]+)['\"]/", $slice, $matches, PREG_SET_ORDER)) {
                foreach ($matches as $m) {
                    $rules[$m[1]] = $m[2];
                }
            }

            // 2. Array rules: 'field' => ['required', 'string', 'max:255']
            if (preg_match_all("/['\"]([a-zA-Z0-9_.*]+)['\"]\s*=>\s*\[([^\]]+)\]/s", $slice, $matches, PREG_SET_ORDER)) {
                foreach ($matches as $m) {
                    $field = $m[1];
                    if (isset($rules[$field])) {
                        continue;
                    }
                    $inner = $m[2];
                    if (preg_match_all("/['\"]([a-zA-Z0-9_:,.-]+)['\"]/", $inner, $parts)) {
                        if (!empty($parts[1])) {
                            $rules[$field] = implode('|', $parts[1]);
                        }
                    }
                }
            }

            return $rules;
        } catch (\Throwable) {
            return [];
        }
    }

    /**
     * @return array{0: list<string>, 1: list<string>}
     */
    private function extractRequestFieldAccess(string $className, string $methodName): array
    {
        try {
            $ref = new ReflectionMethod($className, $methodName);
            $file = $ref->getFileName();
            if (!$file || !is_readable($file)) {
                return [[], []];
            }
            $lines = file($file);
            if (!$lines) {
                return [[], []];
            }
            $slice = implode('', array_slice($lines, $ref->getStartLine() - 1, $ref->getEndLine() - $ref->getStartLine() + 1));

            $fields = [];
            if (preg_match_all('/\$request->(?:input|query|filled|has|boolean|integer|string)\(\s*[\'"]([a-zA-Z0-9_]+)[\'"]/', $slice, $m)) {
                foreach ($m[1] as $f) {
                    if (!in_array($f, ['_token', '_method'], true)) {
                        $fields[] = $f;
                    }
                }
            }
            if (preg_match_all('/\$request->only\(\s*\[([^\]]+)\]/s', $slice, $m)) {
                foreach ($m[1] as $block) {
                    if (preg_match_all('/[\'"]([a-zA-Z0-9_]+)[\'"]/', $block, $keys)) {
                        foreach ($keys[1] as $f) {
                            $fields[] = $f;
                        }
                    }
                }
            }

            $fields = array_values(array_unique($fields));

            return [$fields, $fields];
        } catch (\Throwable) {
            return [[], []];
        }
    }

    /**
     * @param array<string, string> $rules
     */
    private function buildRequestBodyFromRules(array $rules): OA\RequestBody
    {
        $topLevel = [];
        $nestedArrays = [];

        foreach ($rules as $field => $ruleStr) {
            if (preg_match('/^([a-zA-Z0-9_]+)\.\*\.([a-zA-Z0-9_]+)$/', $field, $m)) {
                $nestedArrays[$m[1]][$m[2]] = $ruleStr;
                continue;
            }
            if (str_contains($field, '.*')) {
                $parent = explode('.*', $field)[0];
                if (!isset($topLevel[$parent])) {
                    $topLevel[$parent] = 'array';
                }
                continue;
            }
            $topLevel[$field] = $ruleStr;
        }

        $properties = [];
        $required = [];
        $hasFile = false;

        foreach ($topLevel as $field => $ruleStr) {
            $parts = explode('|', strtolower($ruleStr));
            if (in_array('required', $parts, true)) {
                $required[] = $field;
            }

            if (in_array('file', $parts, true) || in_array('image', $parts, true)) {
                $hasFile = true;
                $properties[] = new OA\Property([
                    'property' => $field,
                    'type' => 'string',
                    'format' => 'binary',
                    'description' => ucwords(str_replace('_', ' ', $field)) . ' file upload',
                ]);
                continue;
            }

            $enum = null;
            foreach ($parts as $p) {
                if (str_starts_with($p, 'in:')) {
                    $enum = array_values(array_filter(explode(',', substr($p, 3)), fn ($v) => $v !== ''));
                    break;
                }
            }

            $type = 'string';
            $format = Generator::UNDEFINED;
            if (in_array('integer', $parts, true) || in_array('int', $parts, true)) {
                $type = 'integer';
            } elseif (in_array('numeric', $parts, true)) {
                $type = 'number';
            } elseif (in_array('boolean', $parts, true) || in_array('bool', $parts, true)) {
                $type = 'boolean';
            } elseif (in_array('array', $parts, true) || isset($nestedArrays[$field])) {
                $type = 'array';
            } elseif (in_array('email', $parts, true)) {
                $format = 'email';
            } elseif (in_array('date', $parts, true)) {
                $format = 'date';
            }

            $example = $this->guessExampleValue($field, $type, $format !== Generator::UNDEFINED ? $format : null, $enum);
            $desc = ucwords(str_replace('_', ' ', $field)) . ' (' . implode(', ', array_slice($parts, 0, 3)) . ')';

            $propConfig = [
                'property' => $field,
                'type' => $type,
                'description' => $desc,
                'example' => $example,
            ];
            if ($format !== Generator::UNDEFINED) {
                $propConfig['format'] = $format;
            }
            if ($enum !== null) {
                $propConfig['enum'] = $enum;
            }

            if ($type === 'array') {
                if (isset($nestedArrays[$field])) {
                    $itemProps = [];
                    $itemRequired = [];
                    foreach ($nestedArrays[$field] as $subField => $subRuleStr) {
                        $subParts = explode('|', strtolower($subRuleStr));
                        if (in_array('required', $subParts, true)) {
                            $itemRequired[] = $subField;
                        }
                        $subType = in_array('integer', $subParts, true) ? 'integer'
                            : (in_array('numeric', $subParts, true) ? 'number'
                            : (in_array('boolean', $subParts, true) ? 'boolean' : 'string'));
                        $itemProps[] = new OA\Property([
                            'property' => $subField,
                            'type' => $subType,
                            'example' => $this->guessExampleValue($subField, $subType),
                        ]);
                    }
                    $itemSchema = ['type' => 'object', 'properties' => $itemProps];
                    if (!empty($itemRequired)) {
                        $itemSchema['required'] = $itemRequired;
                    }
                    $propConfig['items'] = new OA\Items($itemSchema);
                    unset($propConfig['example']);
                } else {
                    $itemType = str_ends_with($field, '_ids') ? 'integer' : 'string';
                    $propConfig['items'] = new OA\Items(['type' => $itemType]);
                    $propConfig['example'] = $itemType === 'integer' ? [1, 2] : ['item1'];
                }
            }

            $properties[] = new OA\Property($propConfig);
        }

        $schemaConfig = [
            'type' => 'object',
            'properties' => $properties,
        ];
        if (!empty($required)) {
            $schemaConfig['required'] = $required;
        }

        $contentType = $hasFile ? 'multipart/form-data' : 'application/json';

        return new OA\RequestBody([
            'required' => !empty($required),
            'content' => [
                new OA\MediaType([
                    'mediaType' => $contentType,
                    'schema' => new OA\Schema($schemaConfig),
                ]),
            ],
        ]);
    }

    private function guessTypeFromName(string $name): string
    {
        $n = strtolower($name);
        if ($n === 'id' || $n === 'page' || $n === 'per_page' || str_ends_with($n, '_id') || str_ends_with($n, '_days') || $n === 'year' || $n === 'month' || $n === 'quantity') {
            return 'integer';
        }
        if (str_contains($n, 'amount') || str_contains($n, 'fee') || str_contains($n, 'price') || str_contains($n, 'marks') || str_contains($n, 'discount') || str_contains($n, 'salary')) {
            return 'number';
        }
        if (str_starts_with($n, 'is_') || str_starts_with($n, 'has_') || str_starts_with($n, 'can_') || $n === 'remember' || $n === 'active') {
            return 'boolean';
        }
        if (str_ends_with($n, '_ids') || str_ends_with($n, 'items') || str_ends_with($n, 'entries') || str_ends_with($n, 'marks')) {
            return 'array';
        }
        return 'string';
    }

    private function guessExampleValue(string $name, string $type, ?string $format = null, ?array $enum = null): mixed
    {
        if (!empty($enum)) {
            return $enum[0];
        }
        if ($type === 'boolean') {
            return true;
        }
        if ($type === 'integer') {
            if ($name === 'per_page') return 15;
            if ($name === 'year') return 2026;
            if ($name === 'month') return 12;
            return 1;
        }
        if ($type === 'number') {
            return 1500.00;
        }
        if ($type === 'array') {
            return str_ends_with($name, '_ids') ? [1, 2] : ['sample'];
        }

        $n = strtolower($name);
        if ($format === 'email' || str_contains($n, 'email')) return 'admin@school.edu.in';
        if ($format === 'date' || $n === 'dob' || str_ends_with($n, '_date') || $n === 'date') return '2026-12-26';
        if (str_contains($n, 'mobile') || str_contains($n, 'phone') || str_contains($n, 'whatsapp')) return '+919876543210';
        if (str_contains($n, 'password')) return 'Secret@123';
        if ($n === 'otp') return '123456';
        if ($n === 'period' || $n === 'month_key' || $n === 'for_month') return '2026-12';
        if (str_contains($n, 'reg_no')) return 'SVPS202600001';
        if (str_contains($n, 'roll_no')) return '12';
        if (str_contains($n, 'code')) return 'SCH-001';
        if (str_contains($n, 'color')) return '#1a237e';
        if (str_contains($n, 'url')) return 'https://example.com';
        if (str_contains($n, 'address')) return '12 Main Road, Patna, Bihar';
        if (str_contains($n, 'remark') || str_contains($n, 'note') || str_contains($n, 'description')) return 'Sample remarks or description';
        if (str_contains($n, 'status')) return 'active';
        if ($n === 'search') return 'Aarav';
        if (str_contains($n, 'name') || str_contains($n, 'title')) return 'Sample Name';

        return 'sample_value';
    }

    private function buildSuccessExample(string $methodLower, ?string $controllerMethod, string $summary): array
    {
        if ($methodLower === 'get' && in_array($controllerMethod, ['index', 'getStudents', 'candidates', 'listExams', 'listStaff'], true)) {
            return [
                'success' => true,
                'message' => 'Data retrieved successfully',
                'data' => [
                    'data' => [['id' => 1, 'name' => 'Sample Record']],
                    'meta' => ['current_page' => 1, 'per_page' => 15, 'total' => 1],
                ],
            ];
        }

        if ($methodLower === 'delete') {
            return [
                'success' => true,
                'message' => 'Deleted successfully',
                'data' => null,
            ];
        }

        return [
            'success' => true,
            'message' => $summary . ' completed successfully',
            'data' => ['id' => 1],
        ];
    }

    private function isPublicRoute(LaravelRoute $route, string $path): bool
    {
        if (str_starts_with($path, '/public/') || str_starts_with($path, '/webhooks/') || str_contains($path, '/callback')) {
            return true;
        }

        $middlewares = $route->gatherMiddleware();
        foreach ($middlewares as $mw) {
            if (is_string($mw) && (str_contains($mw, 'auth') || str_contains($mw, 'permission'))) {
                return false;
            }
        }

        return true;
    }

    private function humanizeAction(string $methodLower, string $path, ?string $controllerMethod): string
    {
        $cleanPath = trim(preg_replace('/\{[^}]+\}/', '', $path), '/');
        $resource = ucwords(str_replace(['/', '-', '_'], ' ', $cleanPath));

        return match ($controllerMethod) {
            'index' => "List {$resource}",
            'store' => "Create {$resource}",
            'show' => "Get {$resource} details",
            'update' => "Update {$resource}",
            'destroy' => "Delete {$resource}",
            default => strtoupper($methodLower) . " {$path}",
        };
    }

    private function resolveTag(string $path, string $action): string
    {
        $map = [
            '/auth' => 'Auth',
            '/student-auth' => 'Student Auth',
            '/users' => 'Users',
            '/roles' => 'Roles',
            '/permissions' => 'Permissions',
            '/staff-permissions' => 'Permissions',
            '/staff' => 'Staff',
            '/students' => 'Students',
            '/student/' => 'Student Portal',
            '/admission' => 'Admission',
            '/applications' => 'Admission',
            '/fee-structures' => 'Admission',
            '/re-admissions' => 'Admission',
            '/promotion' => 'Admission',
            '/public/admission' => 'Public Admission',
            '/public/' => 'Public',
            '/fees' => 'Fees',
            '/fee-' => 'Fees',
            '/payments' => 'Payments',
            '/expenses' => 'Expense',
            '/expense-' => 'Expense',
            '/attendance' => 'Attendance',
            '/timetable' => 'Timetable',
            '/rooms' => 'Timetable',
            '/transport' => 'Transport',
            '/hostel' => 'Hostel',
            '/inventory' => 'Inventory',
            '/library' => 'Library',
            '/payroll' => 'Payroll & HR',
            '/salary' => 'Payroll & HR',
            '/leave' => 'Leave',
            '/holidays' => 'Leave',
            '/certificate' => 'Certificates',
            '/id-card' => 'ID Cards',
            '/gate-pass' => 'Gate Security',
            '/doubts' => 'Doubt Forum',
            '/communications' => 'Communications',
            '/webhooks' => 'Communications',
            '/contacts' => 'Grievances',
            '/feedback' => 'Grievances',
            '/grievances' => 'Grievances',
            '/support' => 'Support',
            '/reports' => 'Reports',
            '/analytics' => 'Analytics',
            '/admission-analytics' => 'Analytics',
            '/settings' => 'Settings',
            '/audit-logs' => 'Settings',
            '/r2' => 'R2 Storage',
            '/website' => 'Website',
            '/notices' => 'Website',
            '/workflows' => 'Workflows',
            '/institutions' => 'Institutions',
            '/organization' => 'Institutions',
            '/departments' => 'Departments',
            '/streams' => 'Streams',
            '/sessions' => 'Sessions',
            '/subjects' => 'Subjects',
            '/academic-calendar' => 'Institutions',
        ];

        foreach ($map as $prefix => $tag) {
            if (str_starts_with($path, $prefix) || str_contains($path, $prefix)) {
                return $tag;
            }
        }

        if (str_contains($action, 'GuardianController')) {
            return 'Guardian';
        }

        return 'General';
    }
}
