<?php

namespace Tests\Feature;

use App\Support\ChristmasCardDirectory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ChristmasCardDirectoryTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('helpdesk_users', function ($table): void {
            $table->id();
            $table->string('role');
            $table->boolean('is_active');
        });
        DB::table('helpdesk_users')->insert([
            'id' => 1,
            'role' => 'admin',
            'is_active' => 1,
        ]);
        Schema::create('helpdesk_christmas_card_recipients', function ($table): void {
            $table->id();
            $table->string('category', 30);
            $table->string('group_name', 100);
            $table->string('subgroup', 100)->nullable();
            $table->string('name', 200);
            $table->date('birthday')->nullable();
            $table->string('gender', 10)->nullable();
            $table->timestamps();
            $table->unique(['category', 'group_name', 'name']);
        });

        Schema::create('helpdesk_christmas_card_categories', function ($table): void {
            $table->string('value', 30)->primary();
            $table->string('label', 100)->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
        Schema::create('helpdesk_christmas_card_groups', function ($table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('name', 100);
            $table->string('label', 100);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('available_for_cards')->default(true);
            $table->timestamps();
            $table->unique(['category_value', 'name']);
        });
        Schema::create('helpdesk_christmas_card_subgroups', function ($table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('name', 100);
            $table->string('label', 100);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->unique(['category_value', 'name']);
        });
        Schema::create('helpdesk_christmas_card_abbreviation_rules', function ($table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('group_name', 100)->nullable();
            $table->string('subgroup_name', 100)->nullable();
            $table->string('abbreviation', 30);
            $table->string('scope_key', 64)->unique();
            $table->timestamps();
        });
        Schema::create('helpdesk_christmas_card_group_label_rules', function ($table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('group_name', 100)->nullable();
            $table->string('prefix', 60);
            $table->string('scope_key', 64)->unique();
            $table->timestamps();
        });

        $timestamp = now();
        foreach (ChristmasCardDirectory::CATEGORIES as $index => $category) {
            DB::table('helpdesk_christmas_card_categories')->insert([
                'value' => $category['value'],
                'label' => $category['label'],
                'sort_order' => $index,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
            $groupNames = match ($category['value']) {
                'barangay' => ChristmasCardDirectory::BARANGAYS,
                'officials' => ChristmasCardDirectory::OFFICIAL_GROUPS,
                'consuls' => ChristmasCardDirectory::CONSUL_GROUPS,
                default => [$category['value']],
            };
            foreach ($groupNames as $groupIndex => $name) {
                DB::table('helpdesk_christmas_card_groups')->insert([
                    'category_value' => $category['value'],
                    'name' => $name,
                    'label' => $name === $category['value'] ? $category['label'] : $name,
                    'sort_order' => $groupIndex,
                    'available_for_cards' => true,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ]);
            }
        }
        foreach (ChristmasCardDirectory::BARANGAY_SUBGROUPS as $index => $name) {
            DB::table('helpdesk_christmas_card_subgroups')->insert([
                'category_value' => 'barangay',
                'name' => $name,
                'label' => $name,
                'sort_order' => $index,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('helpdesk_christmas_card_group_label_rules');
        Schema::dropIfExists('helpdesk_christmas_card_abbreviation_rules');
        Schema::dropIfExists('helpdesk_christmas_card_subgroups');
        Schema::dropIfExists('helpdesk_christmas_card_groups');
        Schema::dropIfExists('helpdesk_christmas_card_categories');
        Schema::dropIfExists('helpdesk_christmas_card_recipients');
        Schema::dropIfExists('helpdesk_users');

        parent::tearDown();
    }

    public function test_directory_and_card_generator_show_sorted_saved_groups(): void
    {
        DB::table('helpdesk_christmas_card_recipients')->insert([
            ['category' => 'others', 'group_name' => 'Community', 'subgroup' => null, 'name' => 'Zed Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => '1st District', 'subgroup' => null, 'name' => 'A Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => '2nd District', 'subgroup' => null, 'name' => 'Second District Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => '3rd District', 'subgroup' => null, 'name' => 'Third District Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => 'Vice Mayor', 'subgroup' => null, 'name' => 'Vice Mayor Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => 'Mayor', 'subgroup' => null, 'name' => 'Mayor Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => 'IPMR', 'subgroup' => null, 'name' => 'IPMR Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => 'SK Federation President', 'subgroup' => null, 'name' => 'SK Federation President Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => 'Barangay Chairperson', 'subgroup' => null, 'name' => 'Barangay Chairperson Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'officials', 'group_name' => 'councilors', 'subgroup' => null, 'name' => 'Later Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'consuls', 'group_name' => 'Japan', 'subgroup' => null, 'name' => 'Japan Consul', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'consuls', 'group_name' => 'Malaysia', 'subgroup' => null, 'name' => 'Malaysia Consul', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'consuls', 'group_name' => 'China', 'subgroup' => null, 'name' => 'China Consul', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'consuls', 'group_name' => 'consuls', 'subgroup' => null, 'name' => 'Unassigned Consul', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'employees', 'group_name' => 'employees', 'subgroup' => null, 'name' => 'Employee Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'barangay', 'group_name' => '1-A', 'subgroup' => 'Barangay Captain', 'name' => 'B Person', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'barangay', 'group_name' => '1-A', 'subgroup' => 'Barangay Kagawad', 'name' => 'M Kagawad', 'created_at' => now(), 'updated_at' => now()],
            ['category' => 'barangay', 'group_name' => '1-A', 'subgroup' => 'Barangay Admin', 'name' => 'A Admin', 'created_at' => now(), 'updated_at' => now()],
        ]);
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];

        $this->withSession($session)
            ->get('/admin/people-directory')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/PeopleDirectory')
                ->where('barangaySubgroups.0', 'Barangay Captain')
                ->where('categoryOptions.3.value', 'consuls')
                ->where('categoryOptions.3.label', 'Consul General')
                ->where('consulGroups.0', 'China')
                ->where('consulGroups.1', 'Malaysia')
                ->where('consulGroups.2', 'Japan')
                ->where('categoryOptions.4.value', 'employees')
                ->where('officialGroups.0', 'Mayor')
                ->where('officialGroups.1', 'Vice Mayor')
                ->where('officialGroups.2', '1st District')
                ->where('officialGroups.5', 'IPMR')
                ->where('officialGroups.6', 'SK Federation President')
                ->where('officialGroups.7', 'Barangay Chairperson')
                ->where('categories.0.value', 'barangay')
                ->where('categories.0.groups.0.name', '1-A')
                ->where('categories.0.groups.0.people.0.subgroup', 'Barangay Captain')
                ->where('categories.0.groups.0.people.1.name', 'M Kagawad')
                ->where('categories.0.groups.0.people.2.name', 'A Admin')
                ->where('categories.1.value', 'officials')
                ->has('categories.1.groups', 9)
                ->where('categories.1.groups.0.name', 'Mayor')
                ->where('categories.1.groups.0.people.0.name', 'Mayor Person')
                ->where('categories.1.groups.1.name', 'Vice Mayor')
                ->where('categories.1.groups.2.name', '1st District')
                ->where('categories.1.groups.2.people.0.name', 'A Person')
                ->where('categories.1.groups.3.name', '2nd District')
                ->where('categories.1.groups.4.name', '3rd District')
                ->where('categories.1.groups.5.name', 'IPMR')
                ->where('categories.1.groups.6.name', 'SK Federation President')
                ->where('categories.1.groups.7.name', 'Barangay Chairperson')
                ->where('categories.1.groups.8.name', 'Needs group assignment')
                ->where('categories.1.groups.8.names.0', 'Later Person')
                ->where('categories.1.groups.8.availableForCards', false)
                ->where('categories.3.label', 'Consul General')
                ->has('categories.3.groups', 4)
                ->where('categories.3.groups.0.name', 'China')
                ->where('categories.3.groups.0.people.0.name', 'China Consul')
                ->where('categories.3.groups.1.name', 'Malaysia')
                ->where('categories.3.groups.2.name', 'Japan')
                ->where('categories.3.groups.3.name', 'Needs group assignment')
                ->where('categories.3.groups.3.availableForCards', false)
                ->where('categories.4.value', 'employees')
                ->where('categories.4.groups.0.name', 'Employees')
                ->where('categories.4.groups.0.people.0.name', 'Employee Person')
                ->where('categories.5.value', 'others'));

        $this->withSession($session)
            ->get('/admin/tools/christmas-card')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/ChristmasCardGenerator')
                ->where('directory.0.label', 'Barangays')
                ->where('directory.0.groups.0.names.0', 'B Person')
                ->where('directory.0.groups.0.people.0.subgroup', 'Barangay Captain')
                ->where('directory.0.groups.0.people.1.name', 'M Kagawad')
                ->where('directory.0.groups.0.people.2.name', 'A Admin')
                ->where('directory.1.label', 'Officials')
                ->where('directory.1.groups.0.name', 'Mayor')
                ->where('directory.1.groups.0.names.0', 'Mayor Person')
                ->where('directory.1.groups.1.name', 'Vice Mayor')
                ->where('directory.1.groups.2.name', '1st District')
                ->where('directory.1.groups.2.names.0', 'A Person')
                ->where('directory.1.groups.3.name', '2nd District')
                ->where('directory.1.groups.4.name', '3rd District')
                ->where('directory.1.groups.5.name', 'IPMR')
                ->where('directory.1.groups.6.name', 'SK Federation President')
                ->where('directory.1.groups.7.name', 'Barangay Chairperson')
                ->has('directory.1.groups', 9)
                ->where('directory.1.groups.8.availableForCards', false)
                ->where('directory.3.label', 'Consul General')
                ->has('directory.3.groups', 4)
                ->where('directory.3.groups.0.name', 'China')
                ->where('directory.3.groups.1.name', 'Malaysia')
                ->where('directory.3.groups.2.name', 'Japan')
                ->where('directory.3.groups.3.availableForCards', false)
                ->where('directory.4.label', 'Employees')
                ->where('directory.4.groups.0.name', 'Employees')
                ->where('directory.4.groups.0.names.0', 'Employee Person'));
    }

    public function test_directory_accepts_first_district_barangays_and_rejects_other_districts(): void
    {
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'barangay',
                'group_name' => 'Matina Pangi',
                'subgroup' => 'Barangay Kagawad',
                'name' => 'Barangay Recipient',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
            'category' => 'barangay',
            'group_name' => 'Matina Pangi',
            'subgroup' => 'Barangay Kagawad',
            'name' => 'Barangay Recipient',
        ]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'barangay',
                'group_name' => 'Agdao Proper',
                'subgroup' => 'Barangay Kagawad',
                'name' => 'Outside District',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('group_name');
        $this->assertDatabaseMissing('helpdesk_christmas_card_recipients', ['name' => 'Outside District']);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'barangay',
                'group_name' => '21-C',
                'subgroup' => 'Mayor',
                'name' => 'Invalid Subgroup',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('subgroup');
        $this->assertDatabaseMissing('helpdesk_christmas_card_recipients', ['name' => 'Invalid Subgroup']);
    }

    public function test_directory_entries_can_be_reassigned_and_removed(): void
    {
        $id = DB::table('helpdesk_christmas_card_recipients')->insertGetId([
            'category' => 'others',
            'group_name' => 'Visitors',
            'name' => 'Test Recipient',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/{$id}", [
                'category' => 'consuls',
                'group_name' => 'China',
                'name' => 'Test Recipient',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
            'id' => $id,
            'category' => 'consuls',
            'group_name' => 'China',
        ]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/{$id}/delete")
            ->assertRedirect('/admin/people-directory');
        $this->assertDatabaseMissing('helpdesk_christmas_card_recipients', ['id' => $id]);
    }

    public function test_people_are_validated_against_their_configured_category_groups(): void
    {
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'officials',
                'name' => 'Unassigned Official',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('group_name');

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'officials',
                'group_name' => '2nd District',
                'name' => 'District Official',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();

        foreach (['IPMR', 'SK Federation President', 'Barangay Chairperson'] as $group) {
            $this->withSession($session)
                ->from('/admin/people-directory')
                ->post('/admin/people-directory', [
                    'category' => 'officials',
                    'group_name' => $group,
                    'name' => "{$group} Recipient",
                ])
                ->assertRedirect('/admin/people-directory')
                ->assertSessionHasNoErrors();
        }

        $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
            'category' => 'officials',
            'group_name' => '2nd District',
            'name' => 'District Official',
        ]);
        foreach (['IPMR', 'SK Federation President', 'Barangay Chairperson'] as $group) {
            $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
                'category' => 'officials',
                'group_name' => $group,
                'name' => "{$group} Recipient",
            ]);
        }
        foreach (['China', 'Malaysia', 'Japan'] as $country) {
            $this->withSession($session)
                ->from('/admin/people-directory')
                ->post('/admin/people-directory', [
                    'category' => 'consuls',
                    'group_name' => $country,
                    'name' => "{$country} Consul",
                ])
                ->assertRedirect('/admin/people-directory')
                ->assertSessionHasNoErrors();
        }
        foreach (['China', 'Malaysia', 'Japan'] as $country) {
            $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
                'category' => 'consuls',
                'group_name' => $country,
                'name' => "{$country} Consul",
            ]);
        }

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'consuls',
                'group_name' => 'France',
                'name' => 'Unsupported Consul',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('group_name');
        $this->assertDatabaseMissing('helpdesk_christmas_card_recipients', [
            'name' => 'Unsupported Consul',
        ]);
        $this->assertDatabaseMissing('helpdesk_christmas_card_recipients', [
            'name' => 'Unassigned Official',
        ]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'others',
                'group_name' => 'others',
                'name' => 'Other Recipient',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
            'category' => 'others',
            'group_name' => 'others',
            'name' => 'Other Recipient',
        ]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'employees',
                'group_name' => 'employees',
                'name' => 'Employee Recipient',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_recipients', [
            'category' => 'employees',
            'group_name' => 'employees',
            'name' => 'Employee Recipient',
        ]);
    }

    public function test_categories_groups_and_subgroups_can_be_managed_without_deleting_assigned_people(): void
    {
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories', ['label' => 'Volunteer Teams'])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $category = DB::table('helpdesk_christmas_card_categories')->where('value', 'volunteer_teams')->first();
        $this->assertNotNull($category);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/volunteer_teams', ['label' => 'Volunteer Program'])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_categories', [
            'value' => 'volunteer_teams',
            'label' => 'Volunteer Program',
        ]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/volunteer_teams/groups', ['label' => 'Neighborhood 1'])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $group = DB::table('helpdesk_christmas_card_groups')
            ->where('category_value', 'volunteer_teams')
            ->where('name', 'Neighborhood 1')
            ->first();
        $this->assertNotNull($group);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/groups/{$group->id}", ['label' => 'Neighborhood Team 1'])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/volunteer_teams/subgroups', ['label' => 'Core Volunteer'])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $subgroup = DB::table('helpdesk_christmas_card_subgroups')
            ->where('category_value', 'volunteer_teams')
            ->where('name', 'Core Volunteer')
            ->first();
        $this->assertNotNull($subgroup);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/subgroups/{$subgroup->id}", ['label' => 'Core Volunteer Team'])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();

        $this->withSession($session)
            ->get('/admin/tools/christmas-card')
            ->assertInertia(fn (Assert $page) => $page
                ->where('directory.6.value', 'volunteer_teams')
                ->where('directory.6.label', 'Volunteer Program')
                ->where('directory.6.groups.0.name', 'Neighborhood Team 1')
                ->where('directory.6.groups.0.value', 'Neighborhood 1'));

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory', [
                'category' => 'volunteer_teams',
                'group_name' => 'Neighborhood 1',
                'subgroup' => 'Core Volunteer',
                'name' => 'Volunteer Person',
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $personId = DB::table('helpdesk_christmas_card_recipients')->where('name', 'Volunteer Person')->value('id');

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/groups/{$group->id}/delete")
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('form');
        $this->assertDatabaseHas('helpdesk_christmas_card_groups', ['id' => $group->id]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/subgroups/{$subgroup->id}/delete")
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('form');
        $this->assertDatabaseHas('helpdesk_christmas_card_subgroups', ['id' => $subgroup->id]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/volunteer_teams/delete')
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('form');
        $this->assertDatabaseHas('helpdesk_christmas_card_recipients', ['id' => $personId]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/{$personId}/delete")
            ->assertRedirect('/admin/people-directory');

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/groups/{$group->id}/delete")
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post("/admin/people-directory/subgroups/{$subgroup->id}/delete")
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();
        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/volunteer_teams/delete')
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('helpdesk_christmas_card_categories', ['value' => 'volunteer_teams']);
        $this->assertDatabaseMissing('helpdesk_christmas_card_groups', ['id' => $group->id]);
        $this->assertDatabaseMissing('helpdesk_christmas_card_subgroups', ['id' => $subgroup->id]);
    }

    public function test_category_changes_save_category_group_and_subgroup_labels_together(): void
    {
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];
        $firstGroup = DB::table('helpdesk_christmas_card_groups')
            ->where('category_value', 'others')
            ->first();
        $secondGroupId = DB::table('helpdesk_christmas_card_groups')->insertGetId([
            'category_value' => 'others',
            'name' => 'Neighbors',
            'label' => 'Neighbors',
            'sort_order' => 2,
            'available_for_cards' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $subgroupId = DB::table('helpdesk_christmas_card_subgroups')->insertGetId([
            'category_value' => 'others',
            'name' => 'Community',
            'label' => 'Community',
            'sort_order' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/others/save-all', [
                'label' => 'Community People',
                'groups' => [
                    ['id' => $firstGroup->id, 'label' => 'Same label'],
                    ['id' => $secondGroupId, 'label' => 'Same label'],
                ],
                'subgroups' => [['id' => $subgroupId, 'label' => 'Community team']],
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasErrors('groups.1.label');

        $this->assertDatabaseHas('helpdesk_christmas_card_categories', ['value' => 'others', 'label' => 'Others']);
        $this->assertDatabaseHas('helpdesk_christmas_card_groups', ['id' => $firstGroup->id, 'label' => 'Others']);

        $this->withSession($session)
            ->from('/admin/people-directory')
            ->post('/admin/people-directory/categories/others/save-all', [
                'label' => 'Community People',
                'groups' => [
                    ['id' => $firstGroup->id, 'label' => 'General community'],
                    ['id' => $secondGroupId, 'label' => 'Neighborhood group'],
                ],
                'subgroups' => [['id' => $subgroupId, 'label' => 'Community team']],
            ])
            ->assertRedirect('/admin/people-directory')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('helpdesk_christmas_card_categories', ['value' => 'others', 'label' => 'Community People']);
        $this->assertDatabaseHas('helpdesk_christmas_card_groups', ['id' => $firstGroup->id, 'label' => 'General community']);
        $this->assertDatabaseHas('helpdesk_christmas_card_groups', ['id' => $secondGroupId, 'label' => 'Neighborhood group']);
        $this->assertDatabaseHas('helpdesk_christmas_card_subgroups', ['id' => $subgroupId, 'label' => 'Community team']);
    }

    public function test_card_abbreviation_rules_can_be_created_updated_and_deleted(): void
    {
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];
        $payload = [
            'category_value' => 'barangay',
            'group_name' => null,
            'subgroup_name' => 'Barangay Captain',
            'abbreviation' => 'Captain.',
        ];

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post('/admin/tools/christmas-card/abbreviations', $payload)
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasNoErrors();
        $rule = DB::table('helpdesk_christmas_card_abbreviation_rules')->first();
        $this->assertNotNull($rule);

        $this->withSession($session)
            ->get('/admin/tools/christmas-card')
            ->assertInertia(fn (Assert $page) => $page
                ->where('abbreviationRules.0.categoryValue', 'barangay')
                ->where('abbreviationRules.0.subgroupName', 'Barangay Captain')
                ->where('abbreviationRules.0.abbreviation', 'Captain.'));

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post('/admin/tools/christmas-card/abbreviations', $payload)
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasErrors('scope');

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post("/admin/tools/christmas-card/abbreviations/{$rule->id}", [
                ...$payload,
                'group_name' => '1-A',
                'abbreviation' => 'PB.',
            ])
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_abbreviation_rules', [
            'id' => $rule->id,
            'group_name' => '1-A',
            'abbreviation' => 'PB.',
        ]);

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post("/admin/tools/christmas-card/abbreviations/{$rule->id}/delete")
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('helpdesk_christmas_card_abbreviation_rules', ['id' => $rule->id]);
    }

    public function test_card_group_label_rules_can_be_created_updated_and_deleted(): void
    {
        $session = ['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']];
        $payload = [
            'category_value' => 'officials',
            'group_name' => null,
            'prefix' => 'Deputy Mayor -',
        ];

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post('/admin/tools/christmas-card/group-label-rules', $payload)
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasNoErrors();
        $rule = DB::table('helpdesk_christmas_card_group_label_rules')->first();
        $this->assertNotNull($rule);

        $this->withSession($session)
            ->get('/admin/tools/christmas-card')
            ->assertInertia(fn (Assert $page) => $page
                ->where('groupLabelRules.0.categoryValue', 'officials')
                ->where('groupLabelRules.0.prefix', 'Deputy Mayor -'));

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post('/admin/tools/christmas-card/group-label-rules', $payload)
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasErrors('scope');

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post("/admin/tools/christmas-card/group-label-rules/{$rule->id}", [
                ...$payload,
                'group_name' => '1st District',
                'prefix' => 'Councilor -',
            ])
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('helpdesk_christmas_card_group_label_rules', [
            'id' => $rule->id,
            'group_name' => '1st District',
            'prefix' => 'Councilor -',
        ]);

        $this->withSession($session)
            ->from('/admin/tools/christmas-card')
            ->post("/admin/tools/christmas-card/group-label-rules/{$rule->id}/delete")
            ->assertRedirect('/admin/tools/christmas-card')
            ->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('helpdesk_christmas_card_group_label_rules', ['id' => $rule->id]);
    }

}
