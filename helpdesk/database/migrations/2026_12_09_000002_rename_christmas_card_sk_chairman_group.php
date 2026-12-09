<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('helpdesk_christmas_card_recipients')
            ->where('category', 'officials')
            ->where('group_name', 'SK Chairman')
            ->update(['group_name' => 'SK Federation President']);
    }

    public function down(): void
    {
        DB::table('helpdesk_christmas_card_recipients')
            ->where('category', 'officials')
            ->where('group_name', 'SK Federation President')
            ->update(['group_name' => 'SK Chairman']);
    }
};
