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
        // Fix "Diosnesio . Pilones Jr" -> "Diosnesio Pilones Jr."
        // Handle cases where a stray period remains before a suffix at the end
        $name = preg_replace('/\s+\.\s+([A-Z][a-z]+)\s+(Jr|Sr)$/i', ' $1 $2.', $name);

        return $name;
    }
};
