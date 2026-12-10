<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('helpdesk_christmas_card_abbreviation_rules', function (Blueprint $table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('group_name', 100)->nullable();
            $table->string('subgroup_name', 100)->nullable();
            $table->string('abbreviation', 30);
            $table->string('scope_key', 64)->unique();
            $table->timestamps();
            $table->foreign('category_value')
                ->references('value')
                ->on('helpdesk_christmas_card_categories')
                ->cascadeOnDelete();
            $table->foreign(['category_value', 'group_name'])
                ->references(['category_value', 'name'])
                ->on('helpdesk_christmas_card_groups')
                ->cascadeOnDelete();
            $table->foreign(['category_value', 'subgroup_name'])
                ->references(['category_value', 'name'])
                ->on('helpdesk_christmas_card_subgroups')
                ->cascadeOnDelete();
        });

        $timestamp = now();
        $rules = [
            ['category' => 'barangay', 'group' => null, 'subgroup' => 'Barangay Captain', 'abbreviation' => 'PB.'],
            ['category' => 'barangay', 'group' => null, 'subgroup' => 'Barangay Kagawad', 'abbreviation' => 'Kgwd.'],
            ['category' => 'consuls', 'group' => null, 'subgroup' => null, 'abbreviation' => 'ConGen.'],
        ];

        foreach (['1st District', '2nd District', '3rd District', 'IPMR', 'SK Federation President', 'Barangay Chairperson'] as $group) {
            $rules[] = [
                'category' => 'officials',
                'group' => $group,
                'subgroup' => null,
                'abbreviation' => 'Coun.',
            ];
        }

        foreach ($rules as $rule) {
            $scope = [$rule['category'], $rule['group'], $rule['subgroup']];
            DB::table('helpdesk_christmas_card_abbreviation_rules')->insert([
                'category_value' => $rule['category'],
                'group_name' => $rule['group'],
                'subgroup_name' => $rule['subgroup'],
                'abbreviation' => $rule['abbreviation'],
                'scope_key' => hash('sha256', json_encode($scope, JSON_UNESCAPED_UNICODE)),
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('helpdesk_christmas_card_abbreviation_rules');
    }
};
