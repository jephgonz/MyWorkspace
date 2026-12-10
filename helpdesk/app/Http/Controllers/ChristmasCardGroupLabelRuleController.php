<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ChristmasCardGroupLabelRuleController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatedRule($request);
        $scopeKey = $this->scopeKey($validated);
        if ($this->scopeExists($scopeKey)) {
            return back()->withErrors(['scope' => 'A group label rule already exists for this scope.'])->withInput();
        }

        try {
            DB::table('helpdesk_christmas_card_group_label_rules')->insert([
                ...$validated,
                'scope_key' => $scopeKey,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            Log::error('Christmas card group label rule could not be created.', ['exception' => $exception]);

            return back()->withErrors(['form' => 'The group label rule could not be created. Please try again.']);
        }

        return back()->with('success', 'Group label rule created.');
    }

    public function update(Request $request, int $rule): RedirectResponse
    {
        if (! DB::table('helpdesk_christmas_card_group_label_rules')->where('id', $rule)->exists()) {
            return back()->withErrors(['form' => 'That group label rule no longer exists.']);
        }

        $validated = $this->validatedRule($request);
        $scopeKey = $this->scopeKey($validated);
        if ($this->scopeExists($scopeKey, $rule)) {
            return back()->withErrors(['scope' => 'A group label rule already exists for this scope.'])->withInput();
        }

        try {
            DB::table('helpdesk_christmas_card_group_label_rules')
                ->where('id', $rule)
                ->update([
                    ...$validated,
                    'scope_key' => $scopeKey,
                    'updated_at' => now(),
                ]);
        } catch (\Throwable $exception) {
            Log::error('Christmas card group label rule could not be updated.', ['exception' => $exception, 'rule_id' => $rule]);

            return back()->withErrors(['form' => 'The group label rule could not be updated. Please try again.']);
        }

        return back()->with('success', 'Group label rule updated.');
    }

    public function destroy(int $rule): RedirectResponse
    {
        try {
            $deleted = DB::table('helpdesk_christmas_card_group_label_rules')
                ->where('id', $rule)
                ->delete();
            if ($deleted === 0) {
                return back()->withErrors(['form' => 'That group label rule no longer exists.']);
            }
        } catch (\Throwable $exception) {
            Log::error('Christmas card group label rule could not be deleted.', ['exception' => $exception, 'rule_id' => $rule]);

            return back()->withErrors(['form' => 'The group label rule could not be deleted. Please try again.']);
        }

        return back()->with('success', 'Group label rule deleted.');
    }

    private function validatedRule(Request $request): array
    {
        $category = $request->input('category_value');

        $validated = $request->validate([
            'category_value' => ['required', 'string', 'max:30', Rule::exists('helpdesk_christmas_card_categories', 'value')],
            'group_name' => [
                'nullable',
                'string',
                'max:100',
                Rule::exists('helpdesk_christmas_card_groups', 'name')->where('category_value', $category),
            ],
            'prefix' => ['required', 'string', 'max:60'],
        ]);
        $validated['category_value'] = trim($validated['category_value']);
        $validated['group_name'] = isset($validated['group_name']) && trim($validated['group_name']) !== ''
            ? trim($validated['group_name'])
            : null;
        $validated['prefix'] = trim($validated['prefix']);

        if ($validated['prefix'] === '') {
            throw ValidationException::withMessages(['prefix' => 'Enter a prefix.']);
        }

        return $validated;
    }

    private function scopeKey(array $validated): string
    {
        return hash('sha256', json_encode([
            $validated['category_value'],
            $validated['group_name'],
        ], JSON_UNESCAPED_UNICODE));
    }

    private function scopeExists(string $scopeKey, ?int $exceptRule = null): bool
    {
        $query = DB::table('helpdesk_christmas_card_group_label_rules')->where('scope_key', $scopeKey);
        if ($exceptRule !== null) {
            $query->where('id', '!=', $exceptRule);
        }

        return $query->exists();
    }
}
