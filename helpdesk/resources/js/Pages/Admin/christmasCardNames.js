export const CARD_COUNT = 9;

export function isPriorityName(value) {
    return typeof value === 'string' && /PB\./i.test(value);
}

export function formatDirectoryGroupNames(group) {
    if (group.category === 'officials') {
        const counPrefixGroups = [
            '1st District',
            '2nd District',
            '3rd District',
            'IPMR',
            'SK Federation President',
            'Barangay Chairperson',
        ];

        return counPrefixGroups.includes(group.name)
            ? group.names.map((name) => `Coun. ${name}`)
            : group.names;
    }

    if (group.category === 'consuls') {
        return group.names.map((name) => `ConGen. ${name}`);
    }

    if (group.category !== 'barangay') return group.names;

    return group.people.map(({ name, subgroup }) => {
        if (subgroup === 'Barangay Captain') return `PB. ${name}`;
        if (subgroup === 'Barangay Kagawad') return `Kgwd. ${name}`;
        return name;
    });
}

export function makeCardNames(values) {
    const pages = [];
    let page = [];
    values.forEach((value) => {
        if (page.length > 0 && (page.length === CARD_COUNT || isPriorityName(value))) {
            pages.push(page);
            page = [];
        }
        page.push(value);
    });
    if (page.length > 0 || pages.length === 0) pages.push(page);

    return pages.flatMap((pageNames) => [
        ...pageNames,
        ...Array.from({ length: CARD_COUNT - pageNames.length }, () => ''),
    ]);
}

export function appendCardNames(current, recipients) {
    const lastNamedIndex = current.reduce(
        (lastIndex, name, index) => name.trim() ? index : lastIndex,
        -1,
    );
    const next = current.slice(0, lastNamedIndex + 1);
    let targetIndex = next.length;

    recipients.forEach((name) => {
        if (isPriorityName(name) && targetIndex % CARD_COUNT !== 0) {
            targetIndex += CARD_COUNT - (targetIndex % CARD_COUNT);
        }
        next[targetIndex] = name;
        targetIndex += 1;
    });

    const pageLength = Math.max(CARD_COUNT, Math.ceil(next.length / CARD_COUNT) * CARD_COUNT);
    return Array.from({ length: pageLength }, (_, index) => next[index] || '');
}
