<?php

namespace App\Http\Controllers;

use App\Support\ChristmasCardDirectory;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ChristmasCardController extends Controller
{
    public function index(): Response
    {
        $people = DB::table('helpdesk_christmas_card_recipients')
            ->orderBy('category')
            ->orderBy('group_name')
            ->orderBy('name')
            ->get(['id', 'category', 'group_name', 'subgroup', 'name']);
        $categories = DB::table('helpdesk_christmas_card_categories')->orderBy('sort_order')->get();
        $groups = DB::table('helpdesk_christmas_card_groups')->orderBy('sort_order')->get();
        $subgroups = DB::table('helpdesk_christmas_card_subgroups')->orderBy('sort_order')->get();
        $abbreviationRules = DB::table('helpdesk_christmas_card_abbreviation_rules')
            ->orderBy('category_value')
            ->orderBy('group_name')
            ->orderBy('subgroup_name')
            ->get()
            ->map(static fn (object $rule): array => [
                'id' => $rule->id,
                'categoryValue' => $rule->category_value,
                'groupName' => $rule->group_name,
                'subgroupName' => $rule->subgroup_name,
                'abbreviation' => $rule->abbreviation,
            ])
            ->all();
        $groupLabelRules = DB::table('helpdesk_christmas_card_group_label_rules')
            ->orderBy('category_value')
            ->orderBy('group_name')
            ->get()
            ->map(static fn (object $rule): array => [
                'id' => $rule->id,
                'categoryValue' => $rule->category_value,
                'groupName' => $rule->group_name,
                'prefix' => $rule->prefix,
            ])
            ->all();

        return Inertia::render('Admin/ChristmasCardGenerator', [
            'activePage' => 'christmas-card',
            'directory' => ChristmasCardDirectory::categoriesWithGroups($people, $categories, $groups, $subgroups),
            'abbreviationRules' => $abbreviationRules,
            'groupLabelRules' => $groupLabelRules,
        ]);
    }
}
