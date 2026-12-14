import assert from 'node:assert/strict';
import test from 'node:test';
import { createPeopleDirectoryExportRows } from '../../resources/js/Pages/Admin/peopleDirectoryExport.js';

test('Excel export rows include only selected people with category and group labels', () => {
    const categories = [{
        label: 'Barangays',
        groups: [{
            label: '1-A',
            people: [
                {
                    id: 1,
                    name: 'Selected Person',
                    group_label: '1-A',
                    subgroup: 'Barangay Kagawad',
                    subgroup_label: 'Kagawad',
                },
                { id: 2, name: 'Unselected Person', subgroup: 'Barangay Admin' },
            ],
        }],
    }];

    assert.deepEqual(createPeopleDirectoryExportRows(categories, new Set([1])), [{
        name: 'Selected Person',
        category: 'Barangays',
        group: '1-A',
        subgroup: 'Kagawad',
    }]);
});
