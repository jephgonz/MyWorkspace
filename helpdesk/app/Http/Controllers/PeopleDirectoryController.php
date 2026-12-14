<?php

namespace App\Http\Controllers;

use App\Support\ChristmasCardDirectory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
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
            ->get(['id', 'category', 'group_name', 'subgroup', 'name', 'birthday', 'gender']);
        $categoryRecords = DB::table('helpdesk_christmas_card_categories')->orderBy('sort_order')->get();
        $groupRecords = DB::table('helpdesk_christmas_card_groups')->orderBy('sort_order')->get();
        $subgroupRecords = DB::table('helpdesk_christmas_card_subgroups')->orderBy('sort_order')->get();
        $categories = ChristmasCardDirectory::categoriesWithGroups(
            $people,
            $categoryRecords,
            $groupRecords,
            $subgroupRecords,
        );
        $categoryByValue = collect($categories)->keyBy('value');
        $groupValues = static fn (string $value): array => collect($categoryByValue->get($value)['groups'] ?? [])
            ->map(static fn (array $group): string => $group['value'])
            ->all();

        return Inertia::render('Admin/PeopleDirectory', [
            'categories' => $categories,
            'categoryOptions' => array_map(
                static fn (array $category): array => ['value' => $category['value'], 'label' => $category['label']],
                $categories,
            ),
            'barangays' => $groupValues('barangay'),
            'barangaySubgroups' => collect($categoryByValue->get('barangay')['subgroups'] ?? [])
                ->map(static fn (array $subgroup): string => $subgroup['name'])
                ->all(),
            'consulGroups' => $groupValues('consuls'),
            'officialGroups' => $groupValues('officials'),
            'activePage' => 'people-directory',
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:100', Rule::unique('helpdesk_christmas_card_categories', 'label')],
        ]);
        $baseValue = Str::slug($validated['label'], '_');
        if ($baseValue === '') {
            return back()->withErrors(['label' => 'Enter a category name containing letters or numbers.']);
        }

        $value = mb_substr($baseValue, 0, 30);
        $suffix = 2;
        while (DB::table('helpdesk_christmas_card_categories')->where('value', $value)->exists()) {
            $tail = '_'.$suffix++;
            $value = mb_substr($baseValue, 0, 30 - mb_strlen($tail)).$tail;
        }

        try {
            DB::table('helpdesk_christmas_card_categories')->insert([
                'value' => $value,
                'label' => trim($validated['label']),
                'sort_order' => (int) DB::table('helpdesk_christmas_card_categories')->max('sort_order') + 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            Log::error('Directory category could not be created.', ['exception' => $exception]);

            return back()->withErrors(['form' => 'The category could not be created. Please try again.']);
        }

        return back()->with('success', 'Directory category created.');
    }

    public function updateCategory(Request $request, string $category): RedirectResponse
    {
        $validated = $request->validate([
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('helpdesk_christmas_card_categories', 'label')->ignore($category, 'value'),
            ],
        ]);

        try {
            $updated = DB::table('helpdesk_christmas_card_categories')
                ->where('value', $category)
                ->update(['label' => trim($validated['label']), 'updated_at' => now()]);
            if ($updated === 0 && ! DB::table('helpdesk_christmas_card_categories')->where('value', $category)->exists()) {
                return back()->withErrors(['form' => 'That category no longer exists.']);
            }
        } catch (\Throwable $exception) {
            Log::error('Directory category could not be updated.', ['exception' => $exception, 'category' => $category]);

            return back()->withErrors(['form' => 'The category could not be updated. Please try again.']);
        }

        return back()->with('success', 'Directory category updated.');
    }

    public function saveCategoryChanges(Request $request, string $category): RedirectResponse
    {
        $validated = $request->validate([
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('helpdesk_christmas_card_categories', 'label')->ignore($category, 'value'),
            ],
            'groups' => ['present', 'array'],
            'groups.*' => ['required', 'array:id,label'],
            'groups.*.id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('helpdesk_christmas_card_groups', 'id')->where('category_value', $category),
            ],
            'groups.*.label' => ['required', 'string', 'max:100'],
            'subgroups' => ['present', 'array'],
            'subgroups.*' => ['required', 'array:id,label'],
            'subgroups.*.id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('helpdesk_christmas_card_subgroups', 'id')->where('category_value', $category),
            ],
            'subgroups.*.label' => ['required', 'string', 'max:100'],
        ]);

        $validated['label'] = trim($validated['label']);
        if ($validated['label'] === '') {
            throw ValidationException::withMessages(['label' => 'Enter a category name.']);
        }
        if (DB::table('helpdesk_christmas_card_categories')
            ->where('label', $validated['label'])
            ->where('value', '!=', $category)
            ->exists()) {
            throw ValidationException::withMessages(['label' => 'That category name is already in use.']);
        }

        $errors = [];
        foreach (['groups', 'subgroups'] as $kind) {
            $seenLabels = [];
            foreach ($validated[$kind] as $index => $item) {
                $item['label'] = trim($item['label']);
                $normalizedLabel = mb_strtolower($item['label']);
                if ($item['label'] === '') {
                    $errors["{$kind}.{$index}.label"] = 'Enter a name.';
                } elseif (isset($seenLabels[$normalizedLabel])) {
                    $errors["{$kind}.{$index}.label"] = 'Names must be unique within this category.';
                } else {
                    $seenLabels[$normalizedLabel] = true;
                }
                $validated[$kind][$index] = $item;
            }
        }
        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }

        try {
            DB::transaction(function () use ($validated, $category): void {
                if (! DB::table('helpdesk_christmas_card_categories')->where('value', $category)->lockForUpdate()->exists()) {
                    throw new \RuntimeException('That category no longer exists. Refresh and try again.');
                }

                foreach ([
                    'groups' => 'helpdesk_christmas_card_groups',
                    'subgroups' => 'helpdesk_christmas_card_subgroups',
                ] as $kind => $table) {
                    $currentIds = DB::table($table)
                        ->where('category_value', $category)
                        ->orderBy('id')
                        ->pluck('id')
                        ->map(static fn ($id): int => (int) $id)
                        ->all();
                    $submittedIds = array_map(static fn (array $item): int => (int) $item['id'], $validated[$kind]);
                    sort($currentIds);
                    sort($submittedIds);
                    if ($currentIds !== $submittedIds) {
                        throw new \RuntimeException('This category’s groups or subgroups changed. Refresh the page before saving.');
                    }
                }

                DB::table('helpdesk_christmas_card_categories')
                    ->where('value', $category)
                    ->update(['label' => $validated['label'], 'updated_at' => now()]);

                foreach ([
                    'groups' => 'helpdesk_christmas_card_groups',
                    'subgroups' => 'helpdesk_christmas_card_subgroups',
                ] as $kind => $table) {
                    foreach ($validated[$kind] as $item) {
                        DB::table($table)
                            ->where('category_value', $category)
                            ->where('id', $item['id'])
                            ->update(['label' => $item['label'], 'updated_at' => now()]);
                    }
                }
            });
        } catch (\RuntimeException $exception) {
            return back()->withErrors(['form' => $exception->getMessage()]);
        } catch (\Throwable $exception) {
            Log::error('Directory category changes could not be saved.', ['exception' => $exception, 'category' => $category]);

            return back()->withErrors(['form' => 'The category changes could not be saved. Please try again.']);
        }

        return back()->with('success', 'Category changes saved.');
    }

    public function destroyCategory(string $category): RedirectResponse
    {
        if (! DB::table('helpdesk_christmas_card_categories')->where('value', $category)->exists()) {
            return back()->withErrors(['form' => 'That category no longer exists.']);
        }
        if (DB::table('helpdesk_christmas_card_recipients')->where('category', $category)->exists()) {
            return back()->withErrors(['form' => 'Move or delete this category’s people before deleting the category.']);
        }

        try {
            DB::transaction(function () use ($category): void {
                DB::table('helpdesk_christmas_card_groups')->where('category_value', $category)->delete();
                DB::table('helpdesk_christmas_card_subgroups')->where('category_value', $category)->delete();
                DB::table('helpdesk_christmas_card_categories')->where('value', $category)->delete();
            });
        } catch (\Throwable $exception) {
            Log::error('Directory category could not be deleted.', ['exception' => $exception, 'category' => $category]);

            return back()->withErrors(['form' => 'The category could not be deleted. Please try again.']);
        }

        return back()->with('success', 'Directory category deleted.');
    }

    public function storeGroup(Request $request, string $category): RedirectResponse
    {
        if (! DB::table('helpdesk_christmas_card_categories')->where('value', $category)->exists()) {
            return back()->withErrors(['form' => 'Choose an existing category before adding a group.']);
        }
        $validated = $request->validate([
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('helpdesk_christmas_card_groups', 'label')->where('category_value', $category),
                Rule::unique('helpdesk_christmas_card_groups', 'name')->where('category_value', $category),
            ],
        ]);
        $name = trim($validated['label']);

        try {
            DB::table('helpdesk_christmas_card_groups')->insert([
                'category_value' => $category,
                'name' => $name,
                'label' => $name,
                'sort_order' => (int) DB::table('helpdesk_christmas_card_groups')
                    ->where('category_value', $category)
                    ->max('sort_order') + 1,
                'available_for_cards' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            Log::error('Directory group could not be created.', ['exception' => $exception, 'category' => $category]);

            return back()->withErrors(['form' => 'The group could not be created. Please try again.']);
        }

        return back()->with('success', 'Directory group created.');
    }

    public function updateGroup(Request $request, int $group): RedirectResponse
    {
        $groupRecord = DB::table('helpdesk_christmas_card_groups')->where('id', $group)->first();
        if (! $groupRecord) {
            return back()->withErrors(['form' => 'That group no longer exists.']);
        }
        $validated = $request->validate([
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('helpdesk_christmas_card_groups', 'label')
                    ->where('category_value', $groupRecord->category_value)
                    ->ignore($group),
            ],
        ]);

        try {
            $updated = DB::table('helpdesk_christmas_card_groups')
                ->where('id', $group)
                ->update(['label' => trim($validated['label']), 'updated_at' => now()]);
            if ($updated === 0 && ! DB::table('helpdesk_christmas_card_groups')->where('id', $group)->exists()) {
                return back()->withErrors(['form' => 'That group no longer exists.']);
            }
        } catch (\Throwable $exception) {
            Log::error('Directory group could not be updated.', ['exception' => $exception, 'group_id' => $group]);

            return back()->withErrors(['form' => 'The group could not be updated. Please try again.']);
        }

        return back()->with('success', 'Directory group updated.');
    }

    public function destroyGroup(int $group): RedirectResponse
    {
        $groupRecord = DB::table('helpdesk_christmas_card_groups')->where('id', $group)->first();
        if (! $groupRecord) {
            return back()->withErrors(['form' => 'That group no longer exists.']);
        }
        if (DB::table('helpdesk_christmas_card_recipients')
            ->where('category', $groupRecord->category_value)
            ->where('group_name', $groupRecord->name)
            ->exists()) {
            return back()->withErrors(['form' => 'Move or delete this group’s people before deleting the group.']);
        }

        try {
            DB::table('helpdesk_christmas_card_groups')->where('id', $group)->delete();
        } catch (\Throwable $exception) {
            Log::error('Directory group could not be deleted.', ['exception' => $exception, 'group_id' => $group]);

            return back()->withErrors(['form' => 'The group could not be deleted. Please try again.']);
        }

        return back()->with('success', 'Directory group deleted.');
    }

    public function storeSubgroup(Request $request, string $category): RedirectResponse
    {
        if (! DB::table('helpdesk_christmas_card_categories')->where('value', $category)->exists()) {
            return back()->withErrors(['form' => 'Choose an existing category before adding a subgroup.']);
        }
        $validated = $request->validate([
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('helpdesk_christmas_card_subgroups', 'label')->where('category_value', $category),
                Rule::unique('helpdesk_christmas_card_subgroups', 'name')->where('category_value', $category),
            ],
        ]);
        $name = trim($validated['label']);

        try {
            DB::table('helpdesk_christmas_card_subgroups')->insert([
                'category_value' => $category,
                'name' => $name,
                'label' => $name,
                'sort_order' => (int) DB::table('helpdesk_christmas_card_subgroups')
                    ->where('category_value', $category)
                    ->max('sort_order') + 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            Log::error('Directory subgroup could not be created.', ['exception' => $exception, 'category' => $category]);

            return back()->withErrors(['form' => 'The subgroup could not be created. Please try again.']);
        }

        return back()->with('success', 'Directory subgroup created.');
    }

    public function updateSubgroup(Request $request, int $subgroup): RedirectResponse
    {
        $subgroupRecord = DB::table('helpdesk_christmas_card_subgroups')->where('id', $subgroup)->first();
        if (! $subgroupRecord) {
            return back()->withErrors(['form' => 'That subgroup no longer exists.']);
        }
        $validated = $request->validate([
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('helpdesk_christmas_card_subgroups', 'label')
                    ->where('category_value', $subgroupRecord->category_value)
                    ->ignore($subgroup),
            ],
        ]);

        try {
            $updated = DB::table('helpdesk_christmas_card_subgroups')
                ->where('id', $subgroup)
                ->update(['label' => trim($validated['label']), 'updated_at' => now()]);
            if ($updated === 0 && ! DB::table('helpdesk_christmas_card_subgroups')->where('id', $subgroup)->exists()) {
                return back()->withErrors(['form' => 'That subgroup no longer exists.']);
            }
        } catch (\Throwable $exception) {
            Log::error('Directory subgroup could not be updated.', ['exception' => $exception, 'subgroup_id' => $subgroup]);

            return back()->withErrors(['form' => 'The subgroup could not be updated. Please try again.']);
        }

        return back()->with('success', 'Directory subgroup updated.');
    }

    public function destroySubgroup(int $subgroup): RedirectResponse
    {
        $subgroupRecord = DB::table('helpdesk_christmas_card_subgroups')->where('id', $subgroup)->first();
        if (! $subgroupRecord) {
            return back()->withErrors(['form' => 'That subgroup no longer exists.']);
        }
        if (DB::table('helpdesk_christmas_card_recipients')
            ->where('category', $subgroupRecord->category_value)
            ->where('subgroup', $subgroupRecord->name)
            ->exists()) {
            return back()->withErrors(['form' => 'Move or delete this subgroup’s people before deleting the subgroup.']);
        }

        try {
            DB::table('helpdesk_christmas_card_subgroups')->where('id', $subgroup)->delete();
        } catch (\Throwable $exception) {
            Log::error('Directory subgroup could not be deleted.', ['exception' => $exception, 'subgroup_id' => $subgroup]);

            return back()->withErrors(['form' => 'The subgroup could not be deleted. Please try again.']);
        }

        return back()->with('success', 'Directory subgroup deleted.');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules($request));

        try {
            DB::table('helpdesk_christmas_card_recipients')->insert([
                'category' => $validated['category'],
                'group_name' => $this->groupName($validated),
                'subgroup' => $validated['subgroup'] ?? null,
                'name' => trim($validated['name']),
                'birthday' => $validated['birthday'] ?? null,
                'gender' => $validated['gender'] ?? null,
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
                    'subgroup' => $validated['subgroup'] ?? null,
                    'name' => trim($validated['name']),
                    'birthday' => $validated['birthday'] ?? null,
                    'gender' => $validated['gender'] ?? null,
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
        $groupName = $request->input('group_name');
        $subgroupNames = DB::table('helpdesk_christmas_card_subgroups')
            ->where('category_value', $category)
            ->pluck('name')
            ->all();

        $uniqueName = Rule::unique('helpdesk_christmas_card_recipients', 'name')
            ->where('category', $category)
            ->where('group_name', $groupName);
        if ($person !== null) {
            $uniqueName->ignore($person);
        }

        return [
            'category' => ['required', 'string', 'max:30', Rule::exists('helpdesk_christmas_card_categories', 'value')],
            'group_name' => [
                'required',
                'string',
                'max:100',
                Rule::exists('helpdesk_christmas_card_groups', 'name')->where('category_value', $category),
            ],
            'subgroup' => [
                $subgroupNames !== [] && $person === null ? 'required' : 'nullable',
                'string',
                'max:100',
                Rule::in($subgroupNames),
            ],
            'name' => ['required', 'string', 'max:200', $uniqueName],
            'birthday' => ['nullable', 'date', 'before_or_equal:today'],
            'gender' => ['nullable', 'string', Rule::in(['M', 'F'])],
        ];
    }

    private function groupName(array $validated): string
    {
        return trim($validated['group_name']);
    }
}
