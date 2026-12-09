export const CARD_COUNT = 9;
const COUN_PREFIX_GROUPS = [
    '1st District',
    '2nd District',
    '3rd District',
    'IPMR',
    'SK Federation President',
    'Barangay Chairperson',
];

export function isPriorityName(value) {
    return typeof value === 'string' && /PB\./i.test(value);
}

export function formatDirectoryPersonName(category, groupName, person) {
    if (category === 'barangay') {
        if (person.subgroup === 'Barangay Captain') return `PB. ${person.name}`;
        if (person.subgroup === 'Barangay Kagawad') return `Kgwd. ${person.name}`;
    }

    if (category === 'officials' && COUN_PREFIX_GROUPS.includes(groupName)) {
        return `Coun. ${person.name}`;
    }

    if (category === 'consuls') return `ConGen. ${person.name}`;

    return person.name;
}

export function createAllBarangayCaptainsGroup(directory) {
    const category = directory.find((item) => item.value === 'barangay');
    if (!category) return null;

    const people = category.groups
        .flatMap((group) => group.people || [])
        .filter((person) => person.subgroup === 'Barangay Captain');
    if (people.length === 0) return null;

    return {
        id: 'barangay::all-captains',
        category: 'barangay',
        categoryLabel: category.label,
        name: 'All Barangay Captains',
        fillBlankSlots: true,
        people,
        names: people.map((person) => person.name),
    };
}

export function formatDirectoryGroupNames(group) {
    if (group.category === 'barangay') {
        return group.people.map((person) => formatDirectoryPersonName('barangay', group.name, person));
    }

    if (group.category === 'officials' || group.category === 'consuls') {
        return group.names.map((name) => formatDirectoryPersonName(group.category, group.name, { name }));
    }

    return group.names;
}

function directoryPersonSource(categoryLabel, category, groupName, person) {
    if (category === 'barangay') {
        return [categoryLabel, person.group_name || groupName, person.subgroup].filter(Boolean).join(' · ');
    }

    return [categoryLabel, ['officials', 'consuls'].includes(category) ? groupName : '']
        .filter(Boolean)
        .join(' · ');
}

export function formatDirectoryGroupSources(group) {
    if (group.category === 'barangay') {
        return group.people.map((person) => directoryPersonSource(
            group.categoryLabel,
            group.category,
            group.name,
            person,
        ));
    }

    const source = directoryPersonSource(group.categoryLabel, group.category, group.name, {});
    return group.names.map(() => source);
}

export function createDirectorySearchEntries(directory) {
    return directory.flatMap((category) => category.groups
        .filter((group) => group.availableForCards !== false)
        .flatMap((group) => (group.people || []).map((person) => {
            const groupName = person.group_name || group.name;
            return {
                id: `${category.value}::${person.id || `${groupName}::${person.name}`}`,
                name: formatDirectoryPersonName(category.value, group.name, person),
                displayName: person.name,
                source: directoryPersonSource(category.label, category.value, groupName, person),
                searchText: `${person.name} ${category.label} ${groupName} ${person.subgroup || ''}`.toLocaleLowerCase(),
            };
        })));
}

export function searchDirectoryEntries(entries, query) {
    const normalizedQuery = String(query || '')
        .replace(/^(?:PB\.|Kgwd\.|Coun\.|ConGen\.)\s*/i, '')
        .trim()
        .toLocaleLowerCase();

    if (!normalizedQuery) return [];

    return entries
        .filter((entry) => entry.searchText.includes(normalizedQuery))
        .slice(0, 8);
}

export function makeCardEntries(entries, packedPriorityNames = new Set()) {
    const pages = [];
    let page = [];
    entries.forEach((entry) => {
        const startsNewPage = isPriorityName(entry.name) && !packedPriorityNames.has(entry.name);
        if (page.length > 0 && (page.length === CARD_COUNT || startsNewPage)) {
            pages.push(page);
            page = [];
        }
        page.push({ name: entry.name, source: entry.source || '' });
    });
    if (page.length > 0 || pages.length === 0) pages.push(page);

    return pages.flatMap((pageNames) => [
        ...pageNames,
        ...Array.from({ length: CARD_COUNT - pageNames.length }, () => ({ name: '', source: '' })),
    ]);
}

export function appendCardEntries(current, recipients, packedPriorityNames = new Set()) {
    const lastNamedIndex = current.reduce(
        (lastIndex, entry, index) => entry.name.trim() ? index : lastIndex,
        -1,
    );
    const next = current.slice(0, lastNamedIndex + 1);
    let targetIndex = next.length;

    recipients.forEach((entry) => {
        if (isPriorityName(entry.name) && !packedPriorityNames.has(entry.name) && targetIndex % CARD_COUNT !== 0) {
            targetIndex += CARD_COUNT - (targetIndex % CARD_COUNT);
        }
        next[targetIndex] = { name: entry.name, source: entry.source || '' };
        targetIndex += 1;
    });

    const pageLength = Math.max(CARD_COUNT, Math.ceil(next.length / CARD_COUNT) * CARD_COUNT);
    return Array.from({ length: pageLength }, (_, index) => next[index] || { name: '', source: '' });
}

export function fillBlankCardEntries(current, recipients) {
    const next = [...current];
    let targetIndex = 0;

    recipients.forEach((entry) => {
        while (targetIndex < next.length && next[targetIndex].name.trim()) {
            targetIndex += 1;
        }
        next[targetIndex] = { name: entry.name, source: entry.source || '' };
        targetIndex += 1;
    });

    const pageLength = Math.max(CARD_COUNT, Math.ceil(next.length / CARD_COUNT) * CARD_COUNT);
    return Array.from({ length: pageLength }, (_, index) => next[index] || { name: '', source: '' });
}

export function compactCardEntries(entries, packedPriorityNames = new Set()) {
    return makeCardEntries(entries.filter((entry) => entry.name.trim()), packedPriorityNames);
}

export function shuffleCardEntries(entries, packedPriorityNames = new Set(), random = Math.random) {
    const shuffled = entries
        .filter((entry) => entry.name.trim())
        .map((entry) => ({ ...entry }));

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(random() * (index + 1));
        [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    return makeCardEntries(shuffled, packedPriorityNames);
}

export function removeCardEntry(entries, index, packedPriorityNames = new Set()) {
    return compactCardEntries(
        entries.filter((entry, entryIndex) => entryIndex !== index),
        packedPriorityNames,
    );
}

export function makeCardNames(values, packedPriorityNames = new Set()) {
    return makeCardEntries(values.map((name) => ({ name, source: '' })), packedPriorityNames)
        .map((entry) => entry.name);
}

export function appendCardNames(current, recipients) {
    return appendCardEntries(
        current.map((name) => ({ name, source: '' })),
        recipients.map((name) => ({ name, source: '' })),
    ).map((entry) => entry.name);
}

export function fillBlankCardSlots(current, recipients) {
    return fillBlankCardEntries(
        current.map((name) => ({ name, source: '' })),
        recipients.map((name) => ({ name, source: '' })),
    ).map((entry) => entry.name);
}

export function compactCardNames(values, packedPriorityNames = new Set()) {
    return compactCardEntries(
        values.map((name) => ({ name, source: '' })),
        packedPriorityNames,
    ).map((entry) => entry.name);
}
