<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $recipients = DB::table('helpdesk_christmas_card_recipients')
            ->where('name', 'like', '%,%')
            ->get(['id', 'name']);
        $timestamp = now();

        foreach ($recipients as $recipient) {
            $parts = array_map('trim', explode(',', $recipient->name));
            if (count($parts) !== 2 || $parts[0] === '' || $parts[1] === '') {
                throw new RuntimeException("Recipient name '{$recipient->name}' is not in Lastname, Firstname format.");
            }

            DB::table('helpdesk_christmas_card_recipients')
                ->where('id', $recipient->id)
                ->update([
                    'name' => "{$parts[1]} {$parts[0]}",
                    'updated_at' => $timestamp,
                ]);
        }
    }

    public function down(): void {}
};
