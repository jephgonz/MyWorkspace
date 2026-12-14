<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $recipients = DB::table('helpdesk_christmas_card_recipients')
            ->get(['id', 'name']);

        foreach ($recipients as $recipient) {
            $name = $recipient->name;
            $cleaned = $this->normalizeName($name);

            if ($cleaned !== $name) {
                DB::table('helpdesk_christmas_card_recipients')
                    ->where('id', $recipient->id)
                    ->update(['name' => $cleaned]);
            }
        }
    }

    public function down(): void
    {
        // Not reversible
    }

    private function normalizeName(string $name): string
    {
        // Fix "Name . Jr" -> "Name Jr." (stray period before suffix)
        $name = preg_replace('/\s+\.\s*(Jr|Sr)$/i', ' $1.', $name);

        return $name;
    }
};
