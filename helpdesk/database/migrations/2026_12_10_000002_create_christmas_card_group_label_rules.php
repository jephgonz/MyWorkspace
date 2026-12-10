<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('helpdesk_christmas_card_group_label_rules', function (Blueprint $table): void {
            $table->id();
            $table->string('category_value', 30);
            $table->string('group_name', 100)->nullable();
            $table->string('prefix', 60);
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
        });

        if (DB::table('helpdesk_christmas_card_categories')->where('value', 'deputy_mayors')->exists()) {
            $timestamp = now();
            DB::table('helpdesk_christmas_card_group_label_rules')->insert([
                'category_value' => 'deputy_mayors',
                'group_name' => null,
                'prefix' => 'Deputy Mayor -',
                'scope_key' => hash('sha256', json_encode(['deputy_mayors', null], JSON_UNESCAPED_UNICODE)),
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('helpdesk_christmas_card_group_label_rules');
    }
};
