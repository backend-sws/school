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

        // Index existing PathItems & operations from manual @OA\ annotations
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
                if ($op instanceof OA\Operation && $op->operationId !== Generator::UNDEFINED) {
                    $existingOperationIds[$op->operationId] = true;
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

        $routes = Route::getRoutes();
        foreach ($routes as $route) {
            if (!$route instanceof LaravelRoute) {
                continue;
            }

            $rawUri = '/' . ltrim($route->uri(), '/');
            if (!str_starts_with($rawUri, '/api/v1')) {
                continue;
            }

            // Strip /api/v1 prefix because @OA\Server(url="/api/v1")
            $relPath = substr($rawUri, strlen('/api/v1'));
            if ($relPath === '' || $relPath === false) {
                $relPath = '/';
            }

            // Convert optional route params {param?} -> {param} for OpenAPI 3.0 compliance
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
                        // Already documented via manual @OA annotation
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

        // Ensure all tags are registered cleanly
        ksort($usedTags);
        $openApi->tags = array_values($usedTags);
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

        [$summary, $description, $validationRules] = $this->inspectControllerAction($controllerClass, $controllerMethod);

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
        if (preg_match_all('/\{([^}]+)\}/', $openApiPath, $matches)) {
            foreach ($matches[1] as $paramName) {
                $isInt = $paramName === 'id' || str_ends_with($paramName, '_id') || str_ends_with($paramName, 'Id');
                $parameters[] = new OA\Parameter([
                    'name' => $paramName,
                    'in' => 'path',
                    'required' => true,
                    'description' => ucwords(str_replace('_', ' ', $paramName)),
                    'schema' => new OA\Schema(['type' => $isInt ? 'integer' : 'string']),
                ]);
            }
        }

        // Add standard pagination/search query params for index/list endpoints
        if ($methodLower === 'get' && in_array($controllerMethod, ['index', 'getStudents', 'candidates', 'listExams', 'listStaff'], true)) {
            $parameters[] = new OA\Parameter([
                'name' => 'page',
                'in' => 'query',
                'required' => false,
                'schema' => new OA\Schema(['type' => 'integer', 'default' => 1]),
            ]);
            $parameters[] = new OA\Parameter([
                'name' => 'per_page',
                'in' => 'query',
                'required' => false,
                'schema' => new OA\Schema(['type' => 'integer', 'default' => 15]),
            ]);
            $parameters[] = new OA\Parameter([
                'name' => 'search',
                'in' => 'query',
                'required' => false,
                'schema' => new OA\Schema(['type' => 'string']),
            ]);
        }

        $requestBody = Generator::UNDEFINED;
        if (in_array($methodLower, ['post', 'put', 'patch'], true) && !empty($validationRules)) {
            $requestBody = $this->buildRequestBodyFromRules($validationRules);
        }

        $isPublic = $this->isPublicRoute($route, $openApiPath);
        $responses = [
            new OA\Response([
                'response' => $methodLower === 'post' && $controllerMethod === 'store' ? 201 : 200,
                'description' => 'Successful response',
            ]),
        ];

        if (!$isPublic) {
            $responses[] = new OA\Response(['response' => 401, 'description' => 'Unauthenticated']);
            $responses[] = new OA\Response(['response' => 403, 'description' => 'Forbidden']);
        }
        if (in_array($methodLower, ['post', 'put', 'patch'], true)) {
            $responses[] = new OA\Response(['response' => 422, 'description' => 'Validation error']);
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
     * @return array{0: ?string, 1: ?string, 2: array<string, string>}
     */
    private function inspectControllerAction(?string $controllerClass, ?string $method): array
    {
        if (!$controllerClass || !$method || !class_exists($controllerClass) || !method_exists($controllerClass, $method)) {
            return [null, null, []];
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

            return [$summary, $description, $rules];
        } catch (\Throwable) {
            return [null, null, []];
        }
    }

    /**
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

            // Match `'field' => 'rule1|rule2'` patterns inside validate([...]) or rules()
            $rules = [];
            if (preg_match_all("/['\"]([a-zA-Z0-9_.*]+)['\"]\s*=>\s*['\"]([^'\"]+)['\"]/", $slice, $matches, PREG_SET_ORDER)) {
                foreach ($matches as $m) {
                    $field = $m[1];
                    $ruleStr = $m[2];
                    if (str_contains($field, '.*')) {
                        continue;
                    }
                    $rules[$field] = $ruleStr;
                }
            }

            return $rules;
        } catch (\Throwable) {
            return [];
        }
    }

    /**
     * @param array<string, string> $rules
     */
    private function buildRequestBodyFromRules(array $rules): OA\RequestBody
    {
        $properties = [];
        $required = [];
        $hasFile = false;

        foreach ($rules as $field => $ruleStr) {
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
                ]);
                continue;
            }

            $type = 'string';
            $format = Generator::UNDEFINED;
            if (in_array('integer', $parts, true) || in_array('int', $parts, true)) {
                $type = 'integer';
            } elseif (in_array('numeric', $parts, true)) {
                $type = 'number';
            } elseif (in_array('boolean', $parts, true) || in_array('bool', $parts, true)) {
                $type = 'boolean';
            } elseif (in_array('array', $parts, true)) {
                $type = 'array';
            } elseif (in_array('email', $parts, true)) {
                $format = 'email';
            } elseif (in_array('date', $parts, true)) {
                $format = 'date';
            }

            $propConfig = [
                'property' => $field,
                'type' => $type,
            ];
            if ($format !== Generator::UNDEFINED) {
                $propConfig['format'] = $format;
            }
            if ($type === 'array') {
                $propConfig['items'] = new OA\Items(['type' => 'string']);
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
