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

    public static function categoriesWithGroups(Collection $people): array
    {
        $peopleByCategory = $people->groupBy('category');
        $categories = [];

        foreach (self::CATEGORIES as $category) {
            $categoryPeople = $peopleByCategory
                ->get($category['value'], collect())
                ->sortBy('name', SORT_NATURAL | SORT_FLAG_CASE)
                ->values();

            if (in_array($category['value'], ['barangay', 'officials', 'consuls'], true)) {
                $groups = $categoryPeople
                    ->groupBy(static function (object $person) use ($category): string {
                        if ($category['value'] === 'officials' && ! in_array($person->group_name, self::OFFICIAL_GROUPS, true)) {
                            return '__unassigned__';
                        }
                        if ($category['value'] === 'consuls' && ! in_array($person->group_name, self::CONSUL_GROUPS, true)) {
                            return '__unassigned__';
                        }

                        return $person->group_name;
                    })
                    ->map(static function (Collection $members, string $groupName) use ($category): array {
                        if ($category['value'] === 'barangay') {
                            $members = $members->sort(static function (object $first, object $second): int {
                                $firstPosition = array_search($first->subgroup, self::BARANGAY_SUBGROUPS, true);
                                $secondPosition = array_search($second->subgroup, self::BARANGAY_SUBGROUPS, true);
                                $firstPosition = $firstPosition === false ? count(self::BARANGAY_SUBGROUPS) : $firstPosition;
                                $secondPosition = $secondPosition === false ? count(self::BARANGAY_SUBGROUPS) : $secondPosition;

                                return ($firstPosition <=> $secondPosition) ?: strnatcasecmp($first->name, $second->name);
                            });
                        }

                        $members = $members->values();
                        $isUnassigned = $groupName === '__unassigned__';

                        $group = [
                            'name' => $isUnassigned ? 'Needs group assignment' : $groupName,
                            'people' => $members->all(),
                            'names' => $members->pluck('name')->all(),
                        ];
                        if ($isUnassigned) {
                            $group['availableForCards'] = false;
                        }

                        return $group;
                    })
                    ->sortBy(static function (array $group) use ($category): int|string {
                        if ($category['value'] === 'officials') {
                            $position = array_search($group['name'], self::OFFICIAL_GROUPS, true);

                            return $position === false ? count(self::OFFICIAL_GROUPS) : $position;
                        }
                        if ($category['value'] === 'consuls') {
                            $position = array_search($group['name'], self::CONSUL_GROUPS, true);

                            return $position === false ? count(self::CONSUL_GROUPS) : $position;
                        }

                        return $group['name'];
                    }, SORT_NATURAL | SORT_FLAG_CASE)
                    ->values()
                    ->all();
            } else {
                $groups = $categoryPeople->isEmpty() ? [] : [[
                    'name' => $category['label'],
                    'people' => $categoryPeople->all(),
                    'names' => $categoryPeople->pluck('name')->all(),
                ]];
            }

            $categories[] = [...$category, 'groups' => $groups];
        }

        return $categories;
    }
}
