<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    public function admin(Request $request): Response
    {
        try {
            $userCounts = DB::table('helpdesk_users')
                ->selectRaw(
                    'COUNT(*) as total, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active, SUM(CASE WHEN role = ? THEN 1 ELSE 0 END) as administrators',
                    ['admin']
                )
                ->first();
            $accountCounts = [
                'total' => (int) ($userCounts->total ?? 0),
                'active' => (int) ($userCounts->active ?? 0),
                'administrators' => (int) ($userCounts->administrators ?? 0),
            ];
        } catch (\Throwable $exception) {
            Log::error('Admin overview could not load.', ['exception' => $exception]);
            $accountCounts = ['total' => 0, 'active' => 0, 'administrators' => 0];
            session()->flash('error', 'The overview could not be loaded. Check the database connection and schema.');
        }

        try {
            $quarterStartsAt = now()->startOfQuarter();
            $nextQuarterStartsAt = $quarterStartsAt->copy()->addQuarter();
            $taskSummary = DB::table('helpdesk_task_tracker')
                ->where('created_by', $request->session()->get('user.id'))
                ->selectRaw(
                    "SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) as pending_count, SUM(CASE WHEN status = 'completed' AND completed_at >= ? AND completed_at < ? THEN 1 ELSE 0 END) as completed_this_quarter",
                    [$quarterStartsAt, $nextQuarterStartsAt]
                )
                ->first();
            $pendingTaskCount = (int) ($taskSummary->pending_count ?? 0);
            $completedThisQuarterCount = (int) ($taskSummary->completed_this_quarter ?? 0);
            $openTasks = DB::table('helpdesk_task_tracker')
                ->where('created_by', $request->session()->get('user.id'))
                ->where('status', 'todo');
            $openTaskCount = $pendingTaskCount;
            $pendingTasks = $openTasks
                ->orderByRaw('CASE WHEN due_date IS NULL THEN 1 ELSE 0 END')
                ->orderBy('due_date')
                ->orderByDesc('created_at')
                ->limit(4)
                ->get(['id', 'title', 'due_date', 'status']);
        } catch (\Throwable $exception) {
            Log::error('Admin overview task summary could not load.', ['exception' => $exception]);
            $pendingTaskCount = 0;
            $completedThisQuarterCount = 0;
            $openTaskCount = 0;
            $pendingTasks = collect();
            session()->flash('error', 'Your task summary is unavailable. Check that the application database is up to date.');
        }

        return Inertia::render('Admin/Dashboard', [
            'accountCounts' => $accountCounts,
            'openTaskCount' => $openTaskCount,
            'pendingTaskCount' => $pendingTaskCount,
            'completedThisQuarterCount' => $completedThisQuarterCount,
            'pendingTasks' => $pendingTasks,
            'upcomingBirthdays' => $this->upcomingBirthdays(),
            'activePage' => 'overview',
        ]);
    }

    /**
     * People whose birthday falls within the next 30 days, soonest first.
     * Year is ignored (a birthday repeats annually), so December birthdays
     * appear in January too.
     */
    private function upcomingBirthdays(): Collection
    {
        try {
            if (! Schema::hasTable('helpdesk_christmas_card_recipients')
                || ! Schema::hasColumn('helpdesk_christmas_card_recipients', 'birthday')) {
                return collect();
            }

            $today = now()->startOfDay();

            $people = DB::table('helpdesk_christmas_card_recipients')
                ->whereNotNull('birthday')
                ->get(['id', 'name', 'group_name', 'subgroup', 'birthday']);

            return $people
                ->map(static function (object $person) use ($today): ?array {
                    $parts = explode('-', (string) $person->birthday);
                    if (count($parts) < 3 || ! checkdate((int) $parts[1], (int) $parts[2], 2000)) {
                        return null;
                    }

                    $month = (int) $parts[1];
                    $day = (int) $parts[2];
                    // Anchor to Jan 1 first so month/day setters cannot overflow
                    // (e.g. asking for Feb 30 from a March 31 "today").
                    $nextBirthday = $today->copy()->startOfYear()->month($month)->day($day);
                    // A Feb 29 birthday celebrates on Feb 28 in non-leap years.
                    if ((int) $nextBirthday->format('n') !== $month || (int) $nextBirthday->format('j') !== $day) {
                        $nextBirthday = $today->copy()->startOfYear()->month($month)->endOfMonth();
                    }
                    if ($nextBirthday->lessThan($today)) {
                        $nextBirthday->addYear();
                        // Feb 29 rolled into a non-leap year lands on Mar 1;
                        // pull it back to that year's Feb 28.
                        if ((int) $nextBirthday->format('n') !== $month || (int) $nextBirthday->format('j') !== $day) {
                            $nextBirthday = $nextBirthday->startOfYear()->month($month)->endOfMonth();
                        }
                    }
                    $daysUntil = (int) $today->diffInDays($nextBirthday, false);

                    return [
                        'id' => (int) $person->id,
                        'name' => $person->name,
                        'group_name' => $person->group_name,
                        'subgroup' => $person->subgroup,
                        'birthday' => sprintf('%02d-%02d', $month, $day),
                        'days_until' => $daysUntil,
                    ];
                })
                ->filter(static fn (?array $person): bool => $person !== null)
                ->filter(static fn (array $person): bool => $person['days_until'] <= 30)
                ->sortBy([['days_until', 'asc'], ['name', 'asc']])
                ->values()
                ->take(8);
        } catch (\Throwable $exception) {
            Log::error('Upcoming birthdays could not be loaded.', ['exception' => $exception]);

            return collect();
        }
    }
}
