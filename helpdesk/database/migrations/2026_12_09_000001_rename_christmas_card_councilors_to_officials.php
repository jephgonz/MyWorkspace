<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('helpdesk_christmas_card_recipients')
            ->where('category', 'councilors')
            ->update(['category' => 'officials']);
    }

    public function down(): void
    {
        DB::table('helpdesk_christmas_card_recipients')
            ->where('category', 'officials')
            ->update(['category' => 'councilors']);
    }
};
