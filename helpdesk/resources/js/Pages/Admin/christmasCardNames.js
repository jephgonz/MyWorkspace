export const CARD_COUNT = 9;
const CARD_COLUMNS = 3;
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

export function cardGridPosition(index) {
    return {
        column: Math.floor(index / CARD_COLUMNS),
        row: index % CARD_COLUMNS,
    };
}

export function formatDirectoryPersonName(category, groupName, person, abbreviationRules = []) {
    const rule = abbreviationRules
        .filter((candidate) => candidate.categoryValue === category
            && (!candidate.groupName || candidate.groupName === groupName)
            && (!candidate.subgroupName || candidate.subgroupName === person.subgroup))
        .sort((first, second) => {
            const specificity = (candidate) => (candidate.groupName ? 2 : 0) + (candidate.subgroupName ? 1 : 0);
            return specificity(second) - specificity(first);
        })[0];
    const abbreviation = String(rule?.abbreviation || '').trim();

    return abbreviation ? `${abbreviation} ${person.name}` : person.name;
}

export function createAllBarangayCaptainsGroup(directory) {
    const category = directory.find((item) => item.value === 'barangay');
    if (!category) return null;

    const people = category.groups
        .flatMap((group) => (group.people || [])
            .filter((person) => person.subgroup === 'Barangay Captain')
            .map((person) => ({
                ...person,
                group_name: person.group_name || group.value || group.name,
                group_label: person.group_label || group.label || group.name,
            })));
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

export function createAllBarangayStaffGroup(directory) {
    const category = directory.find((item) => item.value === 'barangay');
    if (!category) return null;

    const people = category.groups
        .filter((group) => group.availableForCards !== false)
        .flatMap((group) => (group.people || [])
            .filter((person) => person.subgroup !== 'Barangay Captain')
            .map((person) => ({
                ...person,
                group_name: person.group_name || group.value || group.name,
                group_label: person.group_label || group.label || group.name,
            })));
    if (people.length === 0) return null;

    return {
        id: 'barangay::all-staff',
        category: 'barangay',
        categoryLabel: category.label,
        name: 'All Barangay Staff (Except Captains)',
        label: 'All Barangay Staff (Except Captains)',
        aggregate: true,
        people,
        names: people.map((person) => person.name),
    };
}

export function createBarangayPositionEntries(group) {
    if (group.category !== 'barangay') return [];

    const barangayName = group.value || group.label || group.name;
    const barangays = group.people?.length
        ? [...new Set(group.people.map((person) => (
            person.group_name || person.group_label || barangayName
        )).filter(Boolean))]
        : [barangayName].filter(Boolean);
    const positions = ['CHAIRMAN', 'TREASURER', 'SECRETARY'];

    return barangays.flatMap((barangay) => positions.map((position) => ({
        name: '',
        source: [group.categoryLabel, barangay].filter(Boolean).join(' · '),
        position,
        positionOnly: true,
    })));
}

function createAggregateDirectoryGroup(directory, categoryValue, groupNames, name) {
    const category = directory.find((item) => item.value === categoryValue);
    if (!category) return null;

    const people = category.groups
        .filter((group) => group.availableForCards !== false
            && (!groupNames || groupNames.includes(group.value || group.name)))
        .flatMap((group) => (group.people || []).map((person) => ({
            ...person,
            group_name: person.group_name || group.value || group.name,
            group_label: person.group_label || group.label || group.name,
        })));
    if (people.length === 0) return null;

    return {
        id: `${categoryValue}::all-${name.toLocaleLowerCase().replaceAll(' ', '-')}`,
        category: categoryValue,
        categoryLabel: category.label,
        name,
        label: name,
        value: name,
        aggregate: true,
        people,
        names: people.map((person) => person.name),
    };
}

export function createAllDeputyMayorsGroup(directory) {
    return createAggregateDirectoryGroup(directory, 'deputy_mayors', null, 'All Deputy Mayors');
}

export function createAllCouncilorsGroup(directory) {
    return createAggregateDirectoryGroup(directory, 'officials', COUN_PREFIX_GROUPS, 'All Councilors');
}

export function createAllConsulsGroup(directory) {
    return createAggregateDirectoryGroup(directory, 'consuls', null, 'All Consuls');
}

export function formatDirectoryGroupNames(group, abbreviationRules = []) {
    const people = group.people?.length
        ? group.people
        : (group.names || []).map((name) => ({ name }));

    return people.map((person) => formatDirectoryPersonName(
        group.category,
        person.group_name || group.value || group.name,
        person,
        abbreviationRules,
    ));
}

function formatGroupLabel(categoryValue, groupName, groupLabel, groupLabelRules) {
    const rule = groupLabelRules
        .filter((candidate) => candidate.categoryValue === categoryValue
            && (!candidate.groupName || candidate.groupName === groupName))
        .sort((first, second) => Number(Boolean(second.groupName)) - Number(Boolean(first.groupName)))[0];
    const prefix = String(rule?.prefix || '').trim();

    return prefix ? `${prefix} ${groupLabel}` : groupLabel;
}

export function formatDirectoryGroupPositions(group, groupLabelRules = []) {
    const people = group.people?.length
        ? group.people
        : (group.names || []).map((name) => ({ name }));

    return people.map((person) => {
        const groupName = person.group_name || group.value || group.name;
        const groupLabel = person.group_label || person.group_name || group.label || group.name || '';

        return formatGroupLabel(group.category, groupName, groupLabel, groupLabelRules);
    });
}

function directoryPersonSource(categoryLabel, category, groupName, person) {
    if (category === 'barangay') {
        return [
            categoryLabel,
            person.group_label || person.group_name || groupName,
            person.subgroup_label || person.subgroup,
        ].filter(Boolean).join(' · ');
    }

    const label = person.group_label || groupName;
    return [
        categoryLabel,
        label !== categoryLabel ? label : '',
        person.subgroup_label || person.subgroup,
    ].filter(Boolean).join(' · ');
}

export function formatDirectoryGroupSources(group) {
    if (group.aggregate) {
        return group.people.map((person) => directoryPersonSource(
            group.categoryLabel,
            group.category,
            person.group_name || group.value || group.name,
            person,
        ));
    }

    if (group.category === 'barangay') {
        return group.people.map((person) => directoryPersonSource(
            group.categoryLabel,
            group.category,
            group.label || group.name,
            person,
        ));
    }

    const source = directoryPersonSource(group.categoryLabel, group.category, group.label || group.name, {
        group_label: group.label,
    });
    return group.names.map(() => source);
}

export function createDirectorySearchEntries(directory, abbreviationRules = [], groupLabelRules = []) {
    return directory.flatMap((category) => category.groups
        .filter((group) => group.availableForCards !== false)
        .flatMap((group) => (group.people || []).map((person) => {
            const groupName = person.group_name || group.value || group.name;
            const groupLabel = person.group_label || group.label || groupName;
            const position = person.group_label || person.group_name || group.label || group.name || '';
            return {
                id: `${category.value}::${person.id || `${groupName}::${person.name}`}`,
                name: formatDirectoryPersonName(category.value, group.value || group.name, person, abbreviationRules),
                displayName: person.name,
                source: directoryPersonSource(category.label, category.value, groupName, person),
                position: formatGroupLabel(category.value, groupName, position, groupLabelRules),
                searchText: `${person.name} ${category.label} ${groupName} ${groupLabel} ${person.subgroup_label || person.subgroup || ''}`.toLocaleLowerCase(),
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

function normalizeCardEntry(entry) {
    return {
        name: entry.name,
        source: entry.source || '',
        ...(Object.prototype.hasOwnProperty.call(entry, 'position') ? { position: entry.position || '' } : {}),
        ...(entry.positionOnly ? { positionOnly: true } : {}),
    };
}

export function makeCardEntries(entries) {
    const pages = [];
    let page = [];
    entries.forEach((entry) => {
        if (page.length === CARD_COUNT) {
            pages.push(page);
            page = [];
        }
        page.push(normalizeCardEntry(entry));
    });
    if (page.length > 0 || pages.length === 0) pages.push(page);

    return pages.flatMap((pageNames) => [
        ...pageNames,
        ...Array.from({ length: CARD_COUNT - pageNames.length }, () => ({ name: '', source: '' })),
    ]);
}

export function appendCardEntries(current, recipients, startsNewPage = isPriorityName(recipients[0]?.name)) {
    const lastNamedIndex = current.reduce(
        (lastIndex, entry, index) => entry.name.trim() || entry.positionOnly ? index : lastIndex,
        -1,
    );
    const next = current.slice(0, lastNamedIndex + 1);
    let targetIndex = next.length;

    if (recipients.length > 0 && startsNewPage && targetIndex % CARD_COUNT !== 0) {
        targetIndex += CARD_COUNT - (targetIndex % CARD_COUNT);
    }

    recipients.forEach((entry) => {
        next[targetIndex] = normalizeCardEntry(entry);
        targetIndex += 1;
    });

    const pageLength = Math.max(CARD_COUNT, Math.ceil(next.length / CARD_COUNT) * CARD_COUNT);
    return Array.from({ length: pageLength }, (_, index) => next[index] || { name: '', source: '' });
}

export function fillBlankCardEntries(current, recipients) {
    const next = [...current];
    let targetIndex = 0;

    recipients.forEach((entry) => {
        while (targetIndex < next.length && (next[targetIndex].name.trim() || next[targetIndex].positionOnly)) {
            targetIndex += 1;
        }
        next[targetIndex] = normalizeCardEntry(entry);
        targetIndex += 1;
    });

    const pageLength = Math.max(CARD_COUNT, Math.ceil(next.length / CARD_COUNT) * CARD_COUNT);
    return Array.from({ length: pageLength }, (_, index) => next[index] || { name: '', source: '' });
}

export function placeCardEntry(current, index, entry) {
    return current.map((currentEntry, entryIndex) => entryIndex === index
        ? normalizeCardEntry(entry)
        : currentEntry);
}

export function compactCardEntries(entries) {
    const names = entries
        .filter((entry) => entry.name.trim() || entry.positionOnly)
        .map((entry) => ({ ...entry }));
    const pageLength = Math.max(CARD_COUNT, Math.ceil(names.length / CARD_COUNT) * CARD_COUNT);

    return Array.from({ length: pageLength }, (_, index) => names[index] || { name: '', source: '' });
}

export function shuffleCardEntries(entries, random = Math.random) {
    const shuffled = entries
        .filter((entry) => entry.name.trim() || entry.positionOnly)
        .map((entry) => ({ ...entry }));

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(random() * (index + 1));
        [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    return makeCardEntries(shuffled);
}

export function removeCardEntry(entries, index) {
    return compactCardEntries(entries.filter((entry, entryIndex) => entryIndex !== index));
}

export function makeCardNames(values) {
    return makeCardEntries(values.map((name) => ({ name, source: '' })))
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

export function compactCardNames(values) {
    return compactCardEntries(
        values.map((name) => ({ name, source: '' })),
    ).map((entry) => entry.name);
}
