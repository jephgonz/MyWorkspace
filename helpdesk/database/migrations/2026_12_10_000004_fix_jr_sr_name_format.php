<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $recipients = DB::table('helpdesk_christmas_card_recipients')
            ->get(['id', 'name']);

        // Build map of current names in DB per group
        $allNames = [];
        foreach (DB::table('helpdesk_christmas_card_recipients')->get(['id', 'category', 'group_name', 'name']) as $row) {
            $key = $row->category . '|' . $row->group_name . '|' . $row->name;
            $allNames[$key] = $row->id;
        }

        foreach ($recipients as $recipient) {
            $name = $recipient->name;
            $transformed = $this->moveSuffixToEnd($name);

            if ($transformed === $name) {
                continue;
            }

            $row = DB::table('helpdesk_christmas_card_recipients')
                ->where('id', $recipient->id)
                ->first(['category', 'group_name']);
            if (! $row) {
                continue;
            }

            $newKey = $row->category . '|' . $row->group_name . '|' . $transformed;
            $conflictId = $allNames[$newKey] ?? null;

            if ($conflictId !== null && $conflictId !== $recipient->id) {
                // Same person duplicated with different suffix formatting - remove the duplicate
                DB::table('helpdesk_christmas_card_recipients')
                    ->where('id', $conflictId)
                    ->delete();
                unset($allNames[$newKey]);
            }

            $oldKey = $row->category . '|' . $row->group_name . '|' . $name;
            DB::table('helpdesk_christmas_card_recipients')
                ->where('id', $recipient->id)
                ->update(['name' => $transformed]);
            unset($allNames[$oldKey]);
            $allNames[$newKey] = $recipient->id;
        }
    }

    public function down(): void
    {
        // Not reversible without storing original state
    }

    private function moveSuffixToEnd(string $name): string
    {
        // Suffixes: Jr, Jr., Sr, Sr., II, III, IV (case-insensitive word boundaries)
        if (! preg_match('/\b(Jr\.?|Sr\.?|II|III|IV)\b/i', $name, $matches, PREG_OFFSET_CAPTURE)) {
            return $name;
        }

        $suffix = $matches[1][0];
        $pos = $matches[1][1];
        $before = trim(substr($name, 0, $pos));
        $after = trim(substr($name, $pos + strlen($suffix)));

        // Reassemble: name parts without suffix + suffix at the end
        $parts = array_filter([$before, $after]);

        return trim(implode(' ', $parts) . ' ' . $suffix);
    }
};
