export function createPeopleDirectoryExportRows(categories, selectedPersonIds) {
    return categories.flatMap((category) => category.groups.flatMap((group) => group.people
        .filter((person) => selectedPersonIds.has(person.id))
        .map((person) => ({
            name: person.name,
            category: category.label,
            group: person.group_label || group.label || person.group_name || group.name,
            subgroup: person.subgroup_label || person.subgroup || '',
            birthday: person.birthday || '',
            gender: person.gender === 'M' ? 'Male' : person.gender === 'F' ? 'Female' : '',
        }))));
}
