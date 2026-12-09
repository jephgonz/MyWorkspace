import assert from 'node:assert/strict';
import test from 'node:test';
import { appendCardNames, CARD_COUNT, formatDirectoryGroupNames, isPriorityName, makeCardNames } from '../../resources/js/Pages/Admin/christmasCardNames.js';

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
