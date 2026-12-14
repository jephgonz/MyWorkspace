import assert from 'node:assert/strict';
import test from 'node:test';
import {
    appendCardEntries,
    appendCardNames,
    CARD_COUNT,
    cardGridPosition,
    compactCardEntries,
    compactCardNames,
    createAllConsulsGroup,
    createAllCouncilorsGroup,
    createAllDeputyMayorsGroup,
    createAllBarangayCaptainsGroup,
    createAllBarangayStaffGroup,
    createBarangayPositionEntries,
    createDirectorySearchEntries,
    fillBlankCardEntries,
    fillBlankCardSlots,
    formatDirectoryGroupNames,
    formatDirectoryGroupPositions,
    formatDirectoryGroupSources,
    isPriorityName,
    makeCardNames,
    placeCardEntry,
    removeCardEntry,
    searchDirectoryEntries,
    shuffleCardEntries,
} from '../../resources/js/Pages/Admin/christmasCardNames.js';

const existingAbbreviationRules = [
    { categoryValue: 'barangay', groupName: null, subgroupName: 'Barangay Captain', abbreviation: 'PB.' },
    { categoryValue: 'barangay', groupName: null, subgroupName: 'Barangay Kagawad', abbreviation: 'Kgwd.' },
    { categoryValue: 'consuls', groupName: null, subgroupName: null, abbreviation: 'ConGen.' },
    ...[
        '1st District',
        '2nd District',
        '3rd District',
        'IPMR',
        'SK Federation President',
        'Barangay Chairperson',
    ].map((groupName) => ({
        categoryValue: 'officials',
        groupName,
        subgroupName: null,
        abbreviation: 'Coun.',
    })),
];

test('ordinary names are filled in groups of nine', () => {
    const names = makeCardNames(Array.from({ length: 10 }, (_, index) => `Recipient ${index + 1}`));

    assert.equal(names.length, CARD_COUNT * 2);
    assert.equal(names[8], 'Recipient 9');
    assert.equal(names[9], 'Recipient 10');
    assert.equal(names[10], '');
});

test('card numbering proceeds vertically down each column', () => {
    assert.deepEqual(
        Array.from({ length: CARD_COUNT }, (_, index) => cardGridPosition(index)),
        [
            { column: 0, row: 0 },
            { column: 0, row: 1 },
            { column: 0, row: 2 },
            { column: 1, row: 0 },
            { column: 1, row: 1 },
            { column: 1, row: 2 },
            { column: 2, row: 0 },
            { column: 2, row: 1 },
            { column: 2, row: 2 },
        ],
    );
});

test('PB. names in a sequence do not start extra pages', () => {
    const names = makeCardNames(['First', 'Second', 'PB. Priority', 'After']);

    assert.equal(names.length, CARD_COUNT);
    assert.deepEqual(names.slice(0, 4), ['First', 'Second', 'PB. Priority', 'After']);
});

test('PB. detection is case-insensitive for a directory group start', () => {
    assert.equal(isPriorityName('pb. Priority'), true);
    assert.equal(isPriorityName('Regular name'), false);

    const names = appendCardNames(
        ['Existing recipient', ...Array.from({ length: 8 }, () => '')],
        ['PB. First', 'pb. Second', 'Regular'],
    );

    assert.equal(names.length, CARD_COUNT * 2);
    assert.equal(names[0], 'Existing recipient');
    assert.equal(names[CARD_COUNT], 'PB. First');
    assert.equal(names[CARD_COUNT + 1], 'pb. Second');
    assert.equal(names[CARD_COUNT + 2], 'Regular');
});

test('a later captain in a directory group does not force another page', () => {
    const names = appendCardNames(
        ['Existing recipient', ...Array.from({ length: 8 }, () => '')],
        ['Regular recipient', 'PB. Captain', 'Following recipient'],
    );

    assert.equal(names.length, CARD_COUNT);
    assert.deepEqual(names.slice(1, 4), [
        'Regular recipient',
        'PB. Captain',
        'Following recipient',
    ]);
});

test('directory recipients append after current entries without overwriting them', () => {
    const names = appendCardNames(['Manual recipient', '', ...Array.from({ length: 7 }, () => '')], ['Directory recipient']);

    assert.equal(names.length, CARD_COUNT);
    assert.equal(names[0], 'Manual recipient');
    assert.equal(names[1], 'Directory recipient');
});

test('a priority directory recipient starts on the first card of a new page', () => {
    const names = appendCardNames(['Manual recipient', ...Array.from({ length: 8 }, () => '')], ['PB. Directory recipient', 'Next recipient']);

    assert.equal(names.length, CARD_COUNT * 2);
    assert.equal(names[CARD_COUNT], 'PB. Directory recipient');
    assert.equal(names[CARD_COUNT + 1], 'Next recipient');
});

test('directory group page-break behavior is independent of its abbreviation', () => {
    const current = ['Existing recipient', ...Array.from({ length: 8 }, () => '')]
        .map((name) => ({ name, source: '' }));
    const entries = appendCardEntries(current, [{ name: 'Captain Name', source: 'Barangays · 1-A' }], true);

    assert.equal(entries[CARD_COUNT].name, 'Captain Name');
    assert.equal(entries.length, CARD_COUNT * 2);

    const noBreakEntries = appendCardEntries(current, [{ name: 'PB. Regular Name', source: 'Officials' }], false);
    assert.equal(noBreakEntries[1].name, 'PB. Regular Name');
    assert.equal(noBreakEntries.length, CARD_COUNT);
});

test('placing a recipient in card 2 keeps it in that card', () => {
    const firstPlacement = placeCardEntry(
        [{ name: 'Existing recipient', source: 'Manual entry' }, ...Array.from({ length: 8 }, () => ({ name: '', source: '' }))],
        1,
        { name: 'PB. First Captain', source: 'Barangays · 1-A' },
    );
    const entries = placeCardEntry(
        firstPlacement,
        2,
        { name: 'PB. Second Captain', source: 'Barangays · 2-A' },
    );

    assert.equal(entries.length, CARD_COUNT);
    assert.deepEqual(entries[0], { name: 'Existing recipient', source: 'Manual entry' });
    assert.deepEqual(entries[1], { name: 'PB. First Captain', source: 'Barangays · 1-A' });
    assert.deepEqual(entries[2], { name: 'PB. Second Captain', source: 'Barangays · 2-A' });
    assert.equal(entries[CARD_COUNT], undefined);
});

test('barangay card recipients get role abbreviations and captains start the page', () => {
    const recipients = formatDirectoryGroupNames({
        category: 'barangay',
        people: [
            { name: 'Captain Name', subgroup: 'Barangay Captain' },
            { name: 'Kagawad Name', subgroup: 'Barangay Kagawad' },
            { name: 'Admin Name', subgroup: 'Barangay Admin' },
        ],
    }, existingAbbreviationRules);
    const names = appendCardNames(Array.from({ length: CARD_COUNT }, () => ''), recipients);

    assert.deepEqual(recipients, ['PB. Captain Name', 'Kgwd. Kagawad Name', 'Admin Name']);
    assert.deepEqual(names.slice(0, 3), ['PB. Captain Name', 'Kgwd. Kagawad Name', 'Admin Name']);
});

test('all barangay captains are grouped without kagawads or admins', () => {
    const group = createAllBarangayCaptainsGroup([
        {
            value: 'barangay',
            label: 'Barangays',
            groups: [
                { people: [{ name: 'Captain One', subgroup: 'Barangay Captain' }, { name: 'Kagawad One', subgroup: 'Barangay Kagawad' }] },
                { people: [{ name: 'Captain Two', subgroup: 'Barangay Captain' }, { name: 'Admin One', subgroup: 'Barangay Admin' }] },
            ],
        },
    ]);

    assert.equal(group.name, 'All Barangay Captains');
    assert.deepEqual(group.names, ['Captain One', 'Captain Two']);
    assert.deepEqual(formatDirectoryGroupNames(group, existingAbbreviationRules), ['PB. Captain One', 'PB. Captain Two']);
    assert.equal(group.fillBlankSlots, true);
});

test('all barangay staff includes kagawads and admins but excludes captains', () => {
    const group = createAllBarangayStaffGroup([
        {
            value: 'barangay',
            label: 'Barangays',
            groups: [
                {
                    name: '1-A',
                    people: [
                        { name: 'Captain One', subgroup: 'Barangay Captain' },
                        { name: 'Kagawad One', subgroup: 'Barangay Kagawad' },
                    ],
                },
                {
                    name: '2-A',
                    people: [
                        { name: 'Captain Two', subgroup: 'Barangay Captain' },
                        { name: 'Admin Two', subgroup: 'Barangay Admin' },
                    ],
                },
            ],
        },
    ]);

    assert.equal(group.name, 'All Barangay Staff (Except Captains)');
    assert.deepEqual(group.names, ['Kagawad One', 'Admin Two']);
    assert.deepEqual(formatDirectoryGroupNames(group, existingAbbreviationRules), ['Kgwd. Kagawad One', 'Admin Two']);
});

test('SK position cards are added once for each barangay in the selected group', () => {
    const group = createAllBarangayCaptainsGroup([
        {
            value: 'barangay',
            label: 'Barangays',
            groups: [
                { name: '1-A', people: [{ name: 'Captain One', subgroup: 'Barangay Captain' }] },
                { name: '2-A', people: [{ name: 'Captain Two', subgroup: 'Barangay Captain' }] },
            ],
        },
    ]);
    const positions = createBarangayPositionEntries(group);

    assert.deepEqual(positions.map(({ source, position }) => [source, position]), [
        ['Barangays · 1-A', 'CHAIRMAN'],
        ['Barangays · 1-A', 'TREASURER'],
        ['Barangays · 1-A', 'SECRETARY'],
        ['Barangays · 2-A', 'CHAIRMAN'],
        ['Barangays · 2-A', 'TREASURER'],
        ['Barangays · 2-A', 'SECRETARY'],
    ]);
    assert.ok(positions.every((entry) => entry.name === '' && entry.positionOnly));
});

test('all deputy mayors and selected councilor groups can be imported together', () => {
    const directory = [
        {
            value: 'deputy_mayors',
            label: 'Deputy Mayors',
            groups: [
                {
                    value: 'Iranon Tribe',
                    label: 'Iranon Tribe',
                    people: [{ name: 'Deputy One', group_name: 'Iranon Tribe', group_label: 'Iranon Tribe' }],
                },
                {
                    value: 'Sama Tribe',
                    label: 'Sama Tribe',
                    people: [{ name: 'Deputy Two', group_name: 'Sama Tribe', group_label: 'Sama Tribe' }],
                },
            ],
        },
        {
            value: 'officials',
            label: 'Officials',
            groups: [
                ...[
                    '1st District',
                    '2nd District',
                    '3rd District',
                    'IPMR',
                    'SK Federation President',
                    'Barangay Chairperson',
                ].map((groupName) => ({
                    value: groupName,
                    label: groupName,
                    people: [{ name: `${groupName} Person`, group_name: groupName, group_label: groupName }],
                })),
                {
                    value: 'Mayor',
                    label: 'Mayor',
                    people: [{ name: 'Mayor Person', group_name: 'Mayor', group_label: 'Mayor' }],
                },
            ],
        },
    ];
    const deputyMayors = createAllDeputyMayorsGroup(directory);
    const councilors = createAllCouncilorsGroup(directory);

    assert.equal(deputyMayors.name, 'All Deputy Mayors');
    assert.deepEqual(formatDirectoryGroupNames(deputyMayors), ['Deputy One', 'Deputy Two']);
    assert.deepEqual(formatDirectoryGroupSources(deputyMayors), [
        'Deputy Mayors · Iranon Tribe',
        'Deputy Mayors · Sama Tribe',
    ]);
    assert.deepEqual(formatDirectoryGroupPositions(deputyMayors), ['Iranon Tribe', 'Sama Tribe']);

    assert.equal(councilors.name, 'All Councilors');
    assert.deepEqual(formatDirectoryGroupNames(councilors, existingAbbreviationRules), [
        'Coun. 1st District Person',
        'Coun. 2nd District Person',
        'Coun. 3rd District Person',
        'Coun. IPMR Person',
        'Coun. SK Federation President Person',
        'Coun. Barangay Chairperson Person',
    ]);
    assert.deepEqual(formatDirectoryGroupSources(councilors), [
        'Officials · 1st District',
        'Officials · 2nd District',
        'Officials · 3rd District',
        'Officials · IPMR',
        'Officials · SK Federation President',
        'Officials · Barangay Chairperson',
    ]);
    assert.deepEqual(formatDirectoryGroupPositions(councilors), [
        '1st District',
        '2nd District',
        '3rd District',
        'IPMR',
        'SK Federation President',
        'Barangay Chairperson',
    ]);
});

test('group label rules prefix all groups in their category without changing other categories', () => {
    const rules = [{
        categoryValue: 'deputy_mayors',
        groupName: null,
        prefix: 'Deputy Mayor -',
    }];
    const directory = [{
        value: 'deputy_mayors',
        label: 'Deputy Mayors',
        groups: [{
            value: 'Ata',
            label: 'Ata Tribe',
            people: [{ id: 1, name: 'Deputy One', group_name: 'Ata', group_label: 'Ata Tribe' }],
        }],
    }];
    const aggregate = createAllDeputyMayorsGroup(directory);

    assert.deepEqual(formatDirectoryGroupPositions(aggregate, rules), ['Deputy Mayor - Ata Tribe']);
    assert.deepEqual(createDirectorySearchEntries(directory, [], rules).map((entry) => entry.position), [
        'Deputy Mayor - Ata Tribe',
    ]);
    assert.deepEqual(formatDirectoryGroupPositions({
        category: 'officials',
        people: [{ name: 'Official', group_name: '1st District', group_label: '1st District' }],
    }, rules), ['1st District']);
});

test('all consuls are grouped with their existing name prefix and sources', () => {
    const group = createAllConsulsGroup([{
        value: 'consuls',
        label: 'Consul General',
        groups: [
            {
                value: 'China',
                label: 'China',
                people: [{ name: 'China Consul', group_name: 'China', group_label: 'China' }],
            },
            {
                value: 'Japan',
                label: 'Japan',
                people: [{ name: 'Japan Consul', group_name: 'Japan', group_label: 'Japan' }],
            },
        ],
    }]);

    assert.equal(group.name, 'All Consuls');
    assert.deepEqual(formatDirectoryGroupNames(group, existingAbbreviationRules), ['ConGen. China Consul', 'ConGen. Japan Consul']);
    assert.deepEqual(formatDirectoryGroupSources(group), [
        'Consul General · China',
        'Consul General · Japan',
    ]);
});

test('all captains fill blank cards on the same pages instead of splitting per captain', () => {
    const names = fillBlankCardSlots(
        ['Existing One', '', 'Existing Two', ...Array.from({ length: 6 }, () => '')],
        ['PB. Captain One', 'PB. Captain Two'],
    );

    assert.deepEqual(names.slice(0, 4), ['Existing One', 'PB. Captain One', 'Existing Two', 'PB. Captain Two']);
    assert.equal(names.length, CARD_COUNT);
});

test('directory entries show their category, group, and subgroup source', () => {
    const sources = formatDirectoryGroupSources({
        category: 'barangay',
        categoryLabel: 'Barangays',
        name: 'All Barangay Captains',
        people: [
            { name: 'Captain One', group_name: '1-A', subgroup: 'Barangay Captain' },
            { name: 'Captain Two', group_name: '2-A', subgroup: 'Barangay Captain' },
        ],
    });

    assert.deepEqual(sources, [
        'Barangays · 1-A · Barangay Captain',
        'Barangays · 2-A · Barangay Captain',
    ]);
});

test('manual name edits can search the people directory and keep the selected source', () => {
    const directoryEntries = createDirectorySearchEntries([
        {
            value: 'barangay',
            label: 'Barangays',
            groups: [{
                name: '1-A',
                people: [{
                    id: 1,
                    name: 'Arnel Policarpio',
                    group_name: '1-A',
                    subgroup: 'Barangay Captain',
                }],
            }],
        },
    ], existingAbbreviationRules);
    const matches = searchDirectoryEntries(directoryEntries, 'Arnel');

    assert.equal(matches.length, 1);
    assert.equal(matches[0].name, 'PB. Arnel Policarpio');
    assert.equal(matches[0].source, 'Barangays · 1-A · Barangay Captain');
    assert.equal(matches[0].position, '1-A');
});

test('deleting a name compacts later names in order without reapplying page breaks', () => {
    const names = compactCardNames(['First Recipient', '', 'PB. Captain One', 'PB. Captain Two']);

    assert.deepEqual(names.slice(0, 3), ['First Recipient', 'PB. Captain One', 'PB. Captain Two']);
    assert.equal(names.length, CARD_COUNT);
});

test('compacting card entries keeps source labels attached to their names', () => {
    const entries = compactCardEntries([
        { name: 'First Recipient', source: 'Excel · recipients.xlsx' },
        { name: '', source: '' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ]);

    assert.deepEqual(entries.slice(0, 2), [
        { name: 'First Recipient', source: 'Excel · recipients.xlsx' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ]);
});

test('position-only cards remain in place when appending, filling, and compacting entries', () => {
    const roleCard = { name: '', source: 'Barangays · 1-A', position: 'CHAIRMAN', positionOnly: true };
    const appended = appendCardEntries(
        [{ name: 'Existing recipient', source: '' }, ...Array.from({ length: CARD_COUNT - 1 }, () => ({ name: '', source: '' }))],
        [roleCard],
        false,
    );
    const filled = fillBlankCardEntries(appended, [{ name: 'Next recipient', source: '' }]);
    const compacted = compactCardEntries(appended);

    assert.equal(appended[1].position, 'CHAIRMAN');
    assert.equal(appended[1].positionOnly, true);
    assert.equal(filled[1].position, 'CHAIRMAN');
    assert.equal(filled[2].name, 'Next recipient');
    assert.equal(compacted[1].position, 'CHAIRMAN');
});

test('removing a card entry compacts following names and keeps their sources', () => {
    const entries = removeCardEntry([
        { name: 'First Recipient', source: 'Excel · list.xlsx' },
        { name: 'Deleted Recipient', source: 'Manual entry' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ], 1);

    assert.deepEqual(entries.slice(0, 2), [
        { name: 'First Recipient', source: 'Excel · list.xlsx' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ]);
});

test('removing a name keeps later recipients sequential across the page', () => {
    const entries = removeCardEntry([
        { name: 'First Recipient', source: '' },
        { name: 'Deleted Recipient', source: '' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
        { name: 'Following Recipient', source: '' },
        ...Array.from({ length: 5 }, () => ({ name: '', source: '' })),
    ], 1);

    assert.deepEqual(entries.slice(0, 3), [
        { name: 'First Recipient', source: '' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
        { name: 'Following Recipient', source: '' },
    ]);
    assert.equal(entries.length, CARD_COUNT);
});

test('shuffling randomizes populated cards while keeping source labels attached', () => {
    const entries = shuffleCardEntries([
        { name: 'First', source: 'Source 1' },
        { name: 'Second', source: 'Source 2' },
        { name: '', source: '' },
        { name: 'Third', source: 'Source 3' },
    ], () => 0);

    assert.deepEqual(entries.slice(0, 3), [
        { name: 'Second', source: 'Source 2' },
        { name: 'Third', source: 'Source 3' },
        { name: 'First', source: 'Source 1' },
    ]);
    assert.equal(entries.length, CARD_COUNT);
});

test('directory group positions stay with recipients when entries are added and removed', () => {
    const current = [
        { name: 'Existing Recipient', source: 'Directory', position: 'Iranon Tribe' },
        ...Array.from({ length: 8 }, () => ({ name: '', source: '', position: '' })),
    ];
    const added = appendCardEntries(current, [
        { name: 'New Recipient', source: 'Directory', position: 'Sama Tribe' },
    ]);

    assert.equal(added[0].position, 'Iranon Tribe');
    assert.equal(added[1].position, 'Sama Tribe');

    const removed = removeCardEntry(added, 0);
    assert.equal(removed[0].name, 'New Recipient');
    assert.equal(removed[0].position, 'Sama Tribe');
});

test('shuffling captain names does not create extra pages', () => {
    const entries = shuffleCardEntries([
        { name: 'Regular recipient', source: 'Manual entry' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ], () => 0);

    assert.deepEqual(entries.slice(0, 2), [
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
        { name: 'Regular recipient', source: 'Manual entry' },
    ]);
    assert.equal(entries.length, CARD_COUNT);
});

test('non-barangay directory group names are unchanged', () => {
    const group = { category: 'officials', names: ['Official Name'] };

    assert.deepEqual(formatDirectoryGroupNames(group), ['Official Name']);
});

test('Consul General card recipients get the ConGen. prefix', () => {
    assert.deepEqual(
        formatDirectoryGroupNames({ category: 'consuls', name: 'China', names: ['Consul Name'] }, existingAbbreviationRules),
        ['ConGen. Consul Name'],
    );
});

test('specified official groups get the Coun. card prefix', () => {
    const groups = [
        '1st District',
        '2nd District',
        '3rd District',
        'IPMR',
        'SK Federation President',
        'Barangay Chairperson',
    ];

    groups.forEach((name) => {
        assert.deepEqual(
            formatDirectoryGroupNames({ category: 'officials', name, names: ['Official Name'] }, existingAbbreviationRules),
            ['Coun. Official Name'],
        );
    });

    assert.deepEqual(
        formatDirectoryGroupNames({ category: 'officials', name: 'Mayor', names: ['Mayor Name'] }),
        ['Mayor Name'],
    );
});

test('more specific abbreviation rules override category-wide rules', () => {
    const rules = [
        { categoryValue: 'officials', groupName: null, subgroupName: null, abbreviation: 'Name.' },
        { categoryValue: 'officials', groupName: 'Mayor', subgroupName: null, abbreviation: 'Mayor.' },
    ];

    assert.deepEqual(
        formatDirectoryGroupNames({ category: 'officials', name: 'Mayor', names: ['Mayor Name'] }, rules),
        ['Mayor. Mayor Name'],
    );
    assert.deepEqual(
        formatDirectoryGroupNames({ category: 'officials', name: 'Vice Mayor', names: ['Vice Mayor Name'] }, rules),
        ['Name. Vice Mayor Name'],
    );
});
