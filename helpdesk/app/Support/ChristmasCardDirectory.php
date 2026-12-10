<?php

namespace App\Support;

use Illuminate\Support\Collection;

final class ChristmasCardDirectory
{
    public const CATEGORIES = [
        ['value' => 'barangay', 'label' => 'Barangays'],
        ['value' => 'officials', 'label' => 'Officials'],
        ['value' => 'department_heads', 'label' => 'Department heads'],
        ['value' => 'consuls', 'label' => 'Consul General'],
        ['value' => 'employees', 'label' => 'Employees'],
        ['value' => 'others', 'label' => 'Others'],
    ];

    public const OFFICIAL_GROUPS = [
        'Mayor',
        'Vice Mayor',
        '1st District',
        '2nd District',
        '3rd District',
        'IPMR',
        'SK Federation President',
        'Barangay Chairperson',
    ];

    public const BARANGAY_SUBGROUPS = [
        'Barangay Captain',
        'Barangay Kagawad',
        'Barangay Admin',
    ];

    public const CONSUL_GROUPS = [
        'China',
        'Malaysia',
        'Japan',
    ];

    public const BARANGAYS = [
        '1-A', '2-A', '3-A', '4-A', '5-A', '6-A', '7-A', '8-A', '9-A', '10-A',
        '11-B', '12-B', '13-B', '14-B', '15-B', '16-B', '17-B', '18-B', '19-B', '20-B',
        '21-C', '22-C', '23-C', '24-C', '25-C', '26-C', '27-C', '28-C', '29-C', '30-C',
        '31-D', '32-D', '33-D', '34-D', '35-D', '36-D', '37-D', '38-D', '39-D', '40-D',
        'Bago Aplaya', 'Bago Gallera', 'Baliok', 'Bucana', 'Catalunan Grande',
        'Catalunan Pequeño', 'Dumoy', 'Langub', 'Ma-a', 'Magtuod', 'Matina Aplaya',
        'Matina Crossing', 'Matina Pangi', 'Talomo Proper',
    ];

    public static function categoriesWithGroups(
        Collection $people,
        Collection $categories,
        Collection $groups,
        Collection $subgroups,
    ): array {
        $peopleByCategory = $people->groupBy('category');
        $groupsByCategory = $groups->groupBy('category_value');
        $subgroupsByCategory = $subgroups->groupBy('category_value');

        return $categories
            ->sortBy('sort_order')
            ->map(static function (object $category) use ($peopleByCategory, $groupsByCategory, $subgroupsByCategory): array {
                $categoryPeople = $peopleByCategory->get($category->value, collect());
                $categoryGroups = $groupsByCategory->get($category->value, collect());
                $categorySubgroups = $subgroupsByCategory->get($category->value, collect())->sortBy('sort_order')->values();
                $subgroupOrder = $categorySubgroups->pluck('name')->all();
                $groups = $categoryGroups
                    ->sortBy('sort_order')
                    ->map(static function (object $group) use ($category, $categoryPeople, $subgroupOrder, $categorySubgroups): array {
                        $members = $categoryPeople->where('group_name', $group->name);
                        if ($category->value === 'barangay') {
                            $members = $members->sort(static function (object $first, object $second) use ($subgroupOrder): int {
                                $firstPosition = array_search($first->subgroup, $subgroupOrder, true);
                                $secondPosition = array_search($second->subgroup, $subgroupOrder, true);
                                $firstPosition = $firstPosition === false ? count($subgroupOrder) : $firstPosition;
                                $secondPosition = $secondPosition === false ? count($subgroupOrder) : $secondPosition;

                                return ($firstPosition <=> $secondPosition) ?: strnatcasecmp($first->name, $second->name);
                            });
                        } else {
                            $members = $members->sortBy('name', SORT_NATURAL | SORT_FLAG_CASE);
                        }

                        $members = $members->values();
                        $members = $members->map(static function (object $person) use ($group, $categorySubgroups): array {
                            $subgroup = $categorySubgroups->firstWhere('name', $person->subgroup);

                            return array_merge((array) $person, [
                                'group_label' => $group->label,
                                'subgroup_label' => $subgroup->label ?? $person->subgroup,
                            ]);
                        });
                        $availableForCards = (bool) $group->available_for_cards;

                        return [
                            'id' => $group->id,
                            'name' => $availableForCards ? $group->label : 'Needs group assignment',
                            'value' => $group->name,
                            'label' => $group->label,
                            'availableForCards' => $availableForCards,
                            'people' => $members->all(),
                            'names' => $members->pluck('name')->all(),
                        ];
                    })
                    ->values();

                $configuredNames = $categoryGroups->pluck('name')->all();
                foreach ($categoryPeople->groupBy('group_name') as $groupName => $members) {
                    $groupName = (string) $groupName;
                    if (in_array($groupName, $configuredNames, true)) {
                        continue;
                    }

                    $members = $members->sortBy('name', SORT_NATURAL | SORT_FLAG_CASE)->values();
                    $isUnassigned = match ($category->value) {
                        'officials' => ! in_array($groupName, self::OFFICIAL_GROUPS, true),
                        'consuls' => ! in_array($groupName, self::CONSUL_GROUPS, true),
                        default => false,
                    };
                    $groups->push([
                        'id' => null,
                        'name' => $isUnassigned ? 'Needs group assignment' : $groupName,
                        'value' => $groupName,
                        'label' => $groupName,
                        'availableForCards' => ! $isUnassigned,
                        'people' => $members->all(),
                        'names' => $members->pluck('name')->all(),
                    ]);
                }

                return [
                    'value' => $category->value,
                    'label' => $category->label,
                    'groups' => $groups->all(),
                    'subgroups' => $categorySubgroups->map(static fn (object $subgroup): array => [
                        'id' => $subgroup->id,
                        'name' => $subgroup->name,
                        'label' => $subgroup->label,
                    ])->all(),
                ];
            })
            ->values()
            ->all();
    }
}
