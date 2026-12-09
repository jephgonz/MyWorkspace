import assert from 'node:assert/strict';
import test from 'node:test';
import {
    appendCardNames,
    CARD_COUNT,
    compactCardEntries,
    compactCardNames,
    createAllBarangayCaptainsGroup,
    createDirectorySearchEntries,
    fillBlankCardSlots,
    formatDirectoryGroupNames,
    formatDirectoryGroupSources,
    isPriorityName,
    makeCardNames,
    removeCardEntry,
    searchDirectoryEntries,
    shuffleCardEntries,
} from '../../resources/js/Pages/Admin/christmasCardNames.js';

test('ordinary names are filled in groups of nine', () => {
    const names = makeCardNames(Array.from({ length: 10 }, (_, index) => `Recipient ${index + 1}`));

    assert.equal(names.length, CARD_COUNT * 2);
    assert.equal(names[8], 'Recipient 9');
    assert.equal(names[9], 'Recipient 10');
    assert.equal(names[10], '');
});

test('a PB. name starts a new page and is placed in its first card', () => {
    const names = makeCardNames(['First', 'Second', 'PB. Priority', 'After']);

    assert.equal(names.length, CARD_COUNT * 2);
    assert.deepEqual(names.slice(0, CARD_COUNT), ['First', 'Second', '', '', '', '', '', '', '']);
    assert.equal(names[CARD_COUNT], 'PB. Priority');
    assert.equal(names[CARD_COUNT + 1], 'After');
});

test('PB. detection is case-insensitive and each occurrence starts a page', () => {
    assert.equal(isPriorityName('pb. Priority'), true);
    assert.equal(isPriorityName('Regular name'), false);

    const names = makeCardNames(['PB. First', 'Regular', 'pb. Second']);

    assert.equal(names.length, CARD_COUNT * 2);
    assert.equal(names[0], 'PB. First');
    assert.equal(names[CARD_COUNT], 'pb. Second');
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

test('barangay card recipients get role abbreviations and captains start the page', () => {
    const recipients = formatDirectoryGroupNames({
        category: 'barangay',
        people: [
            { name: 'Captain Name', subgroup: 'Barangay Captain' },
            { name: 'Kagawad Name', subgroup: 'Barangay Kagawad' },
            { name: 'Admin Name', subgroup: 'Barangay Admin' },
        ],
    });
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
    assert.deepEqual(formatDirectoryGroupNames(group), ['PB. Captain One', 'PB. Captain Two']);
    assert.equal(group.fillBlankSlots, true);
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
    ]);
    const matches = searchDirectoryEntries(directoryEntries, 'Arnel');

    assert.equal(matches.length, 1);
    assert.equal(matches[0].name, 'PB. Arnel Policarpio');
    assert.equal(matches[0].source, 'Barangays · 1-A · Barangay Captain');
});

test('deleting a name compacts later names while preserving packed captain cards', () => {
    const names = compactCardNames(
        ['First Recipient', '', 'PB. Captain One', 'PB. Captain Two'],
        new Set(['PB. Captain One', 'PB. Captain Two']),
    );

    assert.deepEqual(names.slice(0, 3), ['First Recipient', 'PB. Captain One', 'PB. Captain Two']);
    assert.equal(names.length, CARD_COUNT);
});

test('compacting card entries keeps source labels attached to their names', () => {
    const entries = compactCardEntries([
        { name: 'First Recipient', source: 'Excel · recipients.xlsx' },
        { name: '', source: '' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ], new Set(['PB. Captain']));

    assert.deepEqual(entries.slice(0, 2), [
        { name: 'First Recipient', source: 'Excel · recipients.xlsx' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ]);
});

test('removing a card entry compacts following names and keeps their sources', () => {
    const entries = removeCardEntry([
        { name: 'First Recipient', source: 'Excel · list.xlsx' },
        { name: 'Deleted Recipient', source: 'Manual entry' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ], 1, new Set(['PB. Captain']));

    assert.deepEqual(entries.slice(0, 2), [
        { name: 'First Recipient', source: 'Excel · list.xlsx' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ]);
});

test('shuffling randomizes populated cards while keeping source labels attached', () => {
    const entries = shuffleCardEntries([
        { name: 'First', source: 'Source 1' },
        { name: 'Second', source: 'Source 2' },
        { name: '', source: '' },
        { name: 'Third', source: 'Source 3' },
    ], new Set(), () => 0);

    assert.deepEqual(entries.slice(0, 3), [
        { name: 'Second', source: 'Source 2' },
        { name: 'Third', source: 'Source 3' },
        { name: 'First', source: 'Source 1' },
    ]);
    assert.equal(entries.length, CARD_COUNT);
});

test('shuffling packed captains keeps them together on the same page', () => {
    const entries = shuffleCardEntries([
        { name: 'Regular recipient', source: 'Manual entry' },
        { name: 'PB. Captain', source: 'Barangays · 1-A · Barangay Captain' },
    ], new Set(['PB. Captain']), () => 0);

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
        formatDirectoryGroupNames({ category: 'consuls', name: 'China', names: ['Consul Name'] }),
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
            formatDirectoryGroupNames({ category: 'officials', name, names: ['Official Name'] }),
            ['Coun. Official Name'],
        );
    });

    assert.deepEqual(
        formatDirectoryGroupNames({ category: 'officials', name: 'Mayor', names: ['Mayor Name'] }),
        ['Mayor Name'],
    );
});
