<?php

use App\Support\ChristmasCardDirectory;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('helpdesk_christmas_card_categories', function (Blueprint $table): void {
            $table->string('value', 30)->primary();
            $table->string('label', 100)->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('helpdesk_christmas_card_groups', function (Blueprint $table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('name', 100);
            $table->string('label', 100);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('available_for_cards')->default(true);
            $table->timestamps();
            $table->unique(['category_value', 'name'], 'idx_christmas_groups_category_name');
            $table->foreign('category_value')
                ->references('value')
                ->on('helpdesk_christmas_card_categories')
                ->restrictOnDelete();
        });

        Schema::create('helpdesk_christmas_card_subgroups', function (Blueprint $table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('name', 100);
            $table->string('label', 100);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->unique(['category_value', 'name'], 'idx_christmas_subgroups_category_name');
            $table->foreign('category_value')
                ->references('value')
                ->on('helpdesk_christmas_card_categories')
                ->restrictOnDelete();
        });

        $timestamp = now();
        $categories = array_map(
            static fn (array $category, int $index): array => [
                'value' => $category['value'],
                'label' => $category['label'],
                'sort_order' => $index,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ],
            ChristmasCardDirectory::CATEGORIES,
            array_keys(ChristmasCardDirectory::CATEGORIES),
        );
        DB::table('helpdesk_christmas_card_categories')->insert($categories);

        $groups = [];
        foreach (ChristmasCardDirectory::CATEGORIES as $category) {
            $names = match ($category['value']) {
                'barangay' => ChristmasCardDirectory::BARANGAYS,
                'officials' => ChristmasCardDirectory::OFFICIAL_GROUPS,
                'consuls' => ChristmasCardDirectory::CONSUL_GROUPS,
                default => [$category['value']],
            };

            foreach ($names as $index => $name) {
                $groups[] = [
                    'category_value' => $category['value'],
                    'name' => $name,
                    'label' => $name === $category['value'] ? $category['label'] : $name,
                    'sort_order' => $index,
                    'available_for_cards' => true,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];
            }
        }
        DB::table('helpdesk_christmas_card_groups')->insert($groups);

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

        $existingCategories = DB::table('helpdesk_christmas_card_recipients')
            ->select('category')
            ->distinct()
            ->get();
        foreach ($existingCategories as $existingCategory) {
            if (DB::table('helpdesk_christmas_card_categories')->where('value', $existingCategory->category)->exists()) {
                continue;
            }

            DB::table('helpdesk_christmas_card_categories')->insert([
                'value' => $existingCategory->category,
                'label' => Str::headline($existingCategory->category),
                'sort_order' => (int) DB::table('helpdesk_christmas_card_categories')->max('sort_order') + 1,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }

        $existingGroups = DB::table('helpdesk_christmas_card_recipients')
            ->select('category', 'group_name')
            ->distinct()
            ->get();
        foreach ($existingGroups as $existingGroup) {
            if (DB::table('helpdesk_christmas_card_groups')
                ->where('category_value', $existingGroup->category)
                ->where('name', $existingGroup->group_name)
                ->exists()) {
                continue;
            }

            $isUnassigned = match ($existingGroup->category) {
                'officials' => ! in_array($existingGroup->group_name, ChristmasCardDirectory::OFFICIAL_GROUPS, true),
                'consuls' => ! in_array($existingGroup->group_name, ChristmasCardDirectory::CONSUL_GROUPS, true),
                default => false,
            };
            DB::table('helpdesk_christmas_card_groups')->insert([
                'category_value' => $existingGroup->category,
                'name' => $existingGroup->group_name,
                'label' => $existingGroup->group_name,
                'sort_order' => (int) DB::table('helpdesk_christmas_card_groups')
                    ->where('category_value', $existingGroup->category)
                    ->max('sort_order') + 1,
                'available_for_cards' => ! $isUnassigned,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }

        DB::table('helpdesk_christmas_card_recipients')
            ->where('subgroup', '')
            ->update(['subgroup' => null, 'updated_at' => $timestamp]);

        $existingSubgroups = DB::table('helpdesk_christmas_card_recipients')
            ->whereNotNull('subgroup')
            ->select('category', 'subgroup')
            ->distinct()
            ->get();
        foreach ($existingSubgroups as $existingSubgroup) {
            if (DB::table('helpdesk_christmas_card_subgroups')
                ->where('category_value', $existingSubgroup->category)
                ->where('name', $existingSubgroup->subgroup)
                ->exists()) {
                continue;
            }

            DB::table('helpdesk_christmas_card_subgroups')->insert([
                'category_value' => $existingSubgroup->category,
                'name' => $existingSubgroup->subgroup,
                'label' => $existingSubgroup->subgroup,
                'sort_order' => (int) DB::table('helpdesk_christmas_card_subgroups')
                    ->where('category_value', $existingSubgroup->category)
                    ->max('sort_order') + 1,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }

        Schema::table('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            $table->foreign(['category', 'group_name'], 'fk_christmas_card_recipient_group')
                ->references(['category_value', 'name'])
                ->on('helpdesk_christmas_card_groups')
                ->restrictOnDelete();
            $table->foreign(['category', 'subgroup'], 'fk_christmas_card_recipient_subgroup')
                ->references(['category_value', 'name'])
                ->on('helpdesk_christmas_card_subgroups')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            $table->dropForeign('fk_christmas_card_recipient_subgroup');
            $table->dropForeign('fk_christmas_card_recipient_group');
        });
        Schema::dropIfExists('helpdesk_christmas_card_subgroups');
        Schema::dropIfExists('helpdesk_christmas_card_groups');
        Schema::dropIfExists('helpdesk_christmas_card_categories');
    }
};
