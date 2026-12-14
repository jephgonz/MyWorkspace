<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('helpdesk_christmas_card_recipients')) {
            return;
        }

        Schema::table('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            if (! Schema::hasColumn('helpdesk_christmas_card_recipients', 'birthday')) {
                $table->date('birthday')->nullable()->after('name');
            }

            if (! Schema::hasColumn('helpdesk_christmas_card_recipients', 'gender')) {
                $table->string('gender', 10)->nullable()->after('birthday');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('helpdesk_christmas_card_recipients')) {
            return;
        }

        Schema::table('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            foreach (['gender', 'birthday'] as $column) {
                if (Schema::hasColumn('helpdesk_christmas_card_recipients', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
