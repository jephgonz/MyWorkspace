<?php

namespace App\Http\Controllers;

use App\Support\ChristmasCardDirectory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PeopleDirectoryController extends Controller
{
    public function index(): Response
    {
        $people = DB::table('helpdesk_christmas_card_recipients')
            ->orderBy('category')
            ->orderBy('group_name')
            ->orderBy('name')
            ->get(['id', 'category', 'group_name', 'subgroup', 'name']);

        return Inertia::render('Admin/PeopleDirectory', [
            'categories' => ChristmasCardDirectory::categoriesWithGroups($people),
            'categoryOptions' => ChristmasCardDirectory::CATEGORIES,
            'barangays' => ChristmasCardDirectory::BARANGAYS,
            'barangaySubgroups' => ChristmasCardDirectory::BARANGAY_SUBGROUPS,
            'consulGroups' => ChristmasCardDirectory::CONSUL_GROUPS,
            'officialGroups' => ChristmasCardDirectory::OFFICIAL_GROUPS,
            'activePage' => 'people-directory',
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules($request));

        try {
            DB::table('helpdesk_christmas_card_recipients')->insert([
                'category' => $validated['category'],
                'group_name' => $this->groupName($validated),
                'subgroup' => $validated['category'] === 'barangay' ? ($validated['subgroup'] ?? null) : null,
                'name' => trim($validated['name']),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            Log::error('Christmas card directory entry could not be created.', ['exception' => $exception]);

            return back()->withErrors(['form' => 'The person could not be added. Check the directory database and try again.']);
        }

        return back()->with('success', 'Person added to the directory.');
    }

    public function update(Request $request, int $person): RedirectResponse
    {
        $validated = $request->validate($this->rules($request, $person));

        try {
            $updated = DB::table('helpdesk_christmas_card_recipients')
                ->where('id', $person)
                ->update([
                    'category' => $validated['category'],
                    'group_name' => $this->groupName($validated),
                    'subgroup' => $validated['category'] === 'barangay' ? ($validated['subgroup'] ?? null) : null,
                    'name' => trim($validated['name']),
                    'updated_at' => now(),
                ]);
            if ($updated === 0 && ! DB::table('helpdesk_christmas_card_recipients')->where('id', $person)->exists()) {
                return back()->withErrors(['form' => 'That directory entry no longer exists.']);
            }
        } catch (\Throwable $exception) {
            Log::error('Christmas card directory entry could not be updated.', ['exception' => $exception, 'person_id' => $person]);

            return back()->withErrors(['form' => 'The person could not be updated. Check the directory database and try again.']);
        }

        return back()->with('success', 'Directory entry updated.');
    }

    public function destroy(int $person): RedirectResponse
    {
        try {
            $deleted = DB::table('helpdesk_christmas_card_recipients')
                ->where('id', $person)
                ->delete();
            if ($deleted === 0) {
                return back()->withErrors(['form' => 'That directory entry no longer exists.']);
            }
        } catch (\Throwable $exception) {
            Log::error('Christmas card directory entry could not be deleted.', ['exception' => $exception, 'person_id' => $person]);

            return back()->withErrors(['form' => 'The person could not be deleted. Check the directory database and try again.']);
        }

        return back()->with('success', 'Person removed from the directory.');
    }

    private function rules(Request $request, ?int $person = null): array
    {
        $category = $request->input('category');
        $hasSelectableGroup = in_array($category, ['barangay', 'officials', 'consuls'], true);
        $groupName = $hasSelectableGroup ? $request->input('group_name') : $category;
        $groupRules = match ($category) {
            'barangay' => ['required', 'string', 'max:100', Rule::in(ChristmasCardDirectory::BARANGAYS)],
            'officials' => ['required', 'string', 'max:100', Rule::in(ChristmasCardDirectory::OFFICIAL_GROUPS)],
            'consuls' => ['required', 'string', 'max:100', Rule::in(ChristmasCardDirectory::CONSUL_GROUPS)],
            default => ['nullable', 'string', 'max:100'],
        };

        $uniqueName = Rule::unique('helpdesk_christmas_card_recipients', 'name')
            ->where('category', $category)
            ->where('group_name', $groupName);
        if ($person !== null) {
            $uniqueName->ignore($person);
        }

        return [
            'category' => ['required', 'string', Rule::in(array_column(ChristmasCardDirectory::CATEGORIES, 'value'))],
            'group_name' => $groupRules,
            'subgroup' => [
                $category === 'barangay' && $person === null ? 'required' : 'nullable',
                'string',
                'max:100',
                Rule::in(ChristmasCardDirectory::BARANGAY_SUBGROUPS),
            ],
            'name' => ['required', 'string', 'max:200', $uniqueName],
        ];
    }

    private function groupName(array $validated): string
    {
        return in_array($validated['category'], ['barangay', 'officials', 'consuls'], true)
            ? trim($validated['group_name'])
            : $validated['category'];
    }
}
