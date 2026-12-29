<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Workflow;

class RoleMappingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Automatically ensures Roles, Permissions, and Workflows are seeded first so a single
     * `php artisan db:seed --class=RoleMappingSeeder --force` safely updates all defaults on production.
     */
    public function run(): void
    {
        // Ensure roles, permissions, and workflows exist and are up to date before mapping
        $this->call([
            RoleSeeder::class,
            PermissionSeeder::class,
            WorkflowSeeder::class,
        ]);

        $mapping = require __DIR__ . '/data/role_mapping.php';

        foreach ($mapping as $roleKey => $data) {
            $roles = Role::withoutGlobalScope('institution_scope')->where('key', $roleKey)->get();

            if ($roles->isEmpty()) {
                $this->command?->warn("Role not found: {$roleKey}");
                continue;
            }

            $workflowIds = isset($data['workflows'])
                ? Workflow::whereIn('key', $data['workflows'])->pluck('id')->toArray()
                : null;

            $permissionIds = null;
            if (array_key_exists('permissions', $data)) {
                if ($data['permissions'] === null) {
                    $permissionIds = Permission::pluck('id')->toArray();
                } else {
                    $permissionIds = Permission::whereIn('key', $data['permissions'])->pluck('id')->toArray();
                }
            }

            foreach ($roles as $role) {
                if ($workflowIds !== null) {
                    $role->workflows()->sync($workflowIds);
                }

                if ($permissionIds !== null) {
                    $role->permissions()->sync($permissionIds);
                }
            }
        }

        // Also ensure fee ledger / ad-hoc / receipt permissions are attached to custom/suffixed roles
        $this->call(FeePermissionsSeeder::class);
    }
}
