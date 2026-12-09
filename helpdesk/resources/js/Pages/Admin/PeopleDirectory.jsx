import React, { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import DashboardLayout from '../../Components/DashboardLayout';
import Collapse from '../../Components/Collapse.jsx';
import { appUrl } from '../../url';

function BarangayGroupField({ groupName, setGroupName, barangays, idPrefix, formId, disabled = false }) {
    return (
        <select
            className="icloud-select h-8 w-full min-w-[150px] text-sm"
            id={`${idPrefix}-group`}
            form={formId}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            disabled={disabled}
            required
        >
            <option value="">Select barangay</option>
            {barangays.map((barangay) => <option key={barangay} value={barangay}>{barangay}</option>)}
        </select>
    );
}

function BarangaySubgroupField({ subgroup, setSubgroup, subgroups, formId, disabled = false, required = false }) {
    return (
        <select
            className="icloud-select h-8 w-full min-w-[150px] text-sm"
            form={formId}
            value={subgroup}
            onChange={(event) => setSubgroup(event.target.value)}
            disabled={disabled}
            required={required}
        >
            <option value="">Select subgroup</option>
            {subgroups.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
    );
}

function CategoryGroupField({ groupName, setGroupName, groups, placeholder, formId, disabled = false }) {
    return (
        <select
            className="icloud-select h-8 w-full min-w-[150px] text-sm"
            form={formId}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            disabled={disabled}
            required
        >
            <option value="">{placeholder}</option>
            {groups.map((group) => <option key={group} value={group}>{group}</option>)}
        </select>
    );
}

function DirectoryEntry({ person, categoryOptions, barangays, barangaySubgroups, consulGroups, officialGroups }) {
    const selectableGroups = person.category === 'officials'
        ? officialGroups
        : person.category === 'consuls'
            ? consulGroups
            : null;
    const form = useForm({
        category: person.category,
        group_name: selectableGroups && !selectableGroups.includes(person.group_name)
            ? ''
            : person.group_name,
        subgroup: person.subgroup || '',
        name: person.name,
    });
    const formId = `directory-person-${person.id}`;
    const categoryLabel = categoryOptions.find((option) => option.value === form.data.category)?.label || form.data.category;

    const updateCategory = (category) => {
        form.setData({
            ...form.data,
            category,
            group_name: '',
            subgroup: '',
        });
    };
    const saveEntry = (data) => {
        form.setData(data);
        form.transform(() => data);
        form.post(appUrl(`/admin/people-directory/${person.id}`), {
            preserveScroll: true,
            onFinish: () => form.transform((current) => current),
        });
    };

    return (
        <>
            <tr className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-4 py-2">
                    <input
                        form={formId}
                        className="icloud-input h-8 text-sm"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        maxLength={200}
                        required
                        aria-label={`Name for ${person.name}`}
                    />
                </td>
                <td className="px-4 py-2">
                    <select
                        form={formId}
                        className="icloud-select h-8 text-sm"
                        value={form.data.category}
                        onChange={(event) => updateCategory(event.target.value)}
                        aria-label={`Category for ${person.name}`}
                    >
                        {categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                </td>
                <td className="px-4 py-2">
                    <div className="space-y-1">
                        {form.data.category === 'barangay' ? (
                            <BarangayGroupField
                                groupName={form.data.group_name}
                                setGroupName={(group_name) => saveEntry({ ...form.data, group_name })}
                                barangays={barangays}
                                idPrefix={`person-${person.id}`}
                                formId={formId}
                                disabled={form.processing}
                            />
                        ) : ['officials', 'consuls'].includes(form.data.category) ? (
                            <CategoryGroupField
                                groupName={form.data.group_name}
                                setGroupName={(group_name) => saveEntry({ ...form.data, group_name })}
                                groups={form.data.category === 'officials' ? officialGroups : consulGroups}
                                placeholder={form.data.category === 'officials' ? 'Select official group' : 'Select country'}
                                formId={formId}
                                disabled={form.processing}
                            />
                        ) : (
                            <span className="text-sm text-slate-600">{categoryLabel}</span>
                        )}
                        {form.processing ? (
                            <span className="block text-[10px] text-slate-400" role="status">Saving this person…</span>
                        ) : form.recentlySuccessful ? (
                            <span className="block text-[10px] text-emerald-600" role="status">Changes saved</span>
                        ) : null}
                    </div>
                </td>
                <td className="px-4 py-2">
                    {form.data.category === 'barangay' ? (
                        <BarangaySubgroupField
                            subgroup={form.data.subgroup}
                            setSubgroup={(subgroup) => saveEntry({ ...form.data, subgroup })}
                            subgroups={barangaySubgroups}
                            formId={formId}
                            disabled={form.processing}
                        />
                    ) : (
                        <span className="text-sm text-slate-400">—</span>
                    )}
                </td>
                <td className="px-4 py-2 text-right">
                    <form
                        id={formId}
                        className="inline-flex items-center justify-end gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            saveEntry(form.data);
                        }}
                    >
                        <button className="text-[11px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest" type="submit" disabled={form.processing}>Save</button>
                        <button
                            className="text-[11px] font-bold text-rose-600 hover:text-rose-800 transition-colors uppercase tracking-widest disabled:opacity-50"
                            type="button"
                            disabled={form.processing}
                            onClick={() => {
                                if (window.confirm(`Remove ${person.name} from the directory?`)) {
                                    form.post(appUrl(`/admin/people-directory/${person.id}/delete`), { preserveScroll: true });
                                }
                            }}
                        >
                            Delete
                        </button>
                    </form>
                </td>
            </tr>
            {Object.keys(form.errors).length > 0 && (
                <tr>
                    <td className="px-4 pb-2 text-xs text-rose-600" colSpan={5} role="alert">
                        {Object.values(form.errors).join(' ')}
                    </td>
                </tr>
            )}
        </>
    );
}

export default function PeopleDirectory({ categories = [], categoryOptions = [], barangays = [], barangaySubgroups = [], consulGroups = [], officialGroups = [] }) {
    const form = useForm({ category: 'barangay', group_name: '', subgroup: '', name: '' });
    const [showForm, setShowForm] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [groupFilter, setGroupFilter] = useState('all');
    const [nameFilter, setNameFilter] = useState('');
    const totalPeople = categories.reduce(
        (total, category) => total + category.groups.reduce((count, group) => count + group.people.length, 0),
        0,
    );
    const groupOptions = useMemo(
        () => categories
            .filter((category) => categoryFilter === 'all' || category.value === categoryFilter)
            .flatMap((category) => category.groups.map((group) => ({
                id: `${category.value}::${group.name}`,
                label: ['officials', 'consuls'].includes(category.value)
                    ? `${category.label} - ${group.name}`
                    : category.value === 'barangay'
                        ? `${category.label} · ${group.name}`
                        : category.label,
            }))),
        [categories, categoryFilter],
    );
    const activeGroupFilter = groupOptions.some((group) => group.id === groupFilter) ? groupFilter : 'all';
    const visibleCategories = useMemo(() => {
        const query = nameFilter.trim().toLocaleLowerCase();

        return categories
            .filter((category) => categoryFilter === 'all' || category.value === categoryFilter)
            .map((category) => ({
                ...category,
                groups: category.groups
                    .filter((group) => activeGroupFilter === 'all' || `${category.value}::${group.name}` === activeGroupFilter)
                    .map((group) => ({
                        ...group,
                        people: group.people.filter((person) => person.name.toLocaleLowerCase().includes(query)),
                    }))
                    .filter((group) => group.people.length > 0),
            }))
            .filter((category) => category.groups.length > 0);
    }, [categories, categoryFilter, activeGroupFilter, nameFilter]);
    const visiblePeopleCount = visibleCategories.reduce(
        (total, category) => total + category.groups.reduce((count, group) => count + group.people.length, 0),
        0,
    );

    const updateCategory = (category) => {
        form.setData({
            ...form.data,
            category,
            group_name: '',
            subgroup: '',
        });
    };

    return (
        <DashboardLayout title="People Directory" activePage="people-directory">
            <section className="people-directory-page space-y-6">
                <header>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">Administration</p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#1d1d1f]">People directory</h1>
                    <p className="mt-1 text-sm text-slate-500">Manage card recipients by category. Barangay recipients are grouped by barangay and subgroup, limited to Davao City’s 1st district.</p>
                </header>

                <section className="icloud-card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-200/60 p-6">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">New directory entry</p>
                            <h2 className="mt-1 text-xl font-bold text-[#1d1d1f]">Add a person</h2>
                        </div>
                        <button className="icloud-btn-secondary" type="button" onClick={() => setShowForm((current) => !current)}>
                            {showForm ? 'Close form' : '+ Add person'}
                        </button>
                    </div>
                    <Collapse open={showForm}>
                        <div className="bg-slate-50/50 p-6">
                            <form
                                className={`people-directory-add-form grid min-w-0 grid-cols-1 items-end gap-4 ${form.data.category === 'barangay' ? 'xl:grid-cols-5' : ['officials', 'consuls'].includes(form.data.category) ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post(appUrl('/admin/people-directory'), {
                                        preserveScroll: true,
                                        onSuccess: () => form.setData('name', ''),
                                    });
                                }}
                            >
                                <label className="flex min-w-0 flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Category</span>
                                    <select className="icloud-select h-10" value={form.data.category} onChange={(event) => updateCategory(event.target.value)}>
                                        {categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                </label>
                                {form.data.category === 'barangay' && (
                                    <label className="flex min-w-0 flex-col gap-1.5">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Barangay</span>
                                        <BarangayGroupField
                                            groupName={form.data.group_name}
                                            setGroupName={(group_name) => form.setData('group_name', group_name)}
                                            barangays={barangays}
                                            idPrefix="new-person"
                                        />
                                    </label>
                                )}
                                {form.data.category === 'barangay' && (
                                    <label className="flex min-w-0 flex-col gap-1.5">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Subgroup</span>
                                        <BarangaySubgroupField
                                            subgroup={form.data.subgroup}
                                            setSubgroup={(subgroup) => form.setData('subgroup', subgroup)}
                                            subgroups={barangaySubgroups}
                                            required
                                        />
                                    </label>
                                )}
                                {['officials', 'consuls'].includes(form.data.category) && (
                                    <label className="flex min-w-0 flex-col gap-1.5">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            {form.data.category === 'officials' ? 'Official group' : 'Country'}
                                        </span>
                                        <CategoryGroupField
                                            groupName={form.data.group_name}
                                            setGroupName={(group_name) => form.setData('group_name', group_name)}
                                            groups={form.data.category === 'officials' ? officialGroups : consulGroups}
                                            placeholder={form.data.category === 'officials' ? 'Select official group' : 'Select country'}
                                        />
                                    </label>
                                )}
                                <label className="flex min-w-0 flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Name</span>
                                    <input className="icloud-input h-10" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} maxLength={200} placeholder="Person’s full name" required />
                                </label>
                                <button className="icloud-btn h-10 w-full min-w-0 whitespace-nowrap px-3 text-xs" type="submit" disabled={form.processing}>Add to directory</button>
                                {Object.keys(form.errors).length > 0 && (
                                    <p className="text-xs text-rose-600 md:col-span-full" role="alert">
                                        {Object.values(form.errors).join(' ')}
                                    </p>
                                )}
                            </form>
                        </div>
                    </Collapse>
                </section>

                <section className="icloud-card overflow-hidden">
                    <div className="p-6 border-b border-slate-200/60 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">People directory</p>
                            <h2 className="text-xl font-bold text-[#1d1d1f] mt-1">Directory entries</h2>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {visiblePeopleCount} of {totalPeople} people
                        </span>
                    </div>
                    <div className="people-directory-filters grid grid-cols-1 gap-2 border-b border-slate-200/60 px-4 py-3 md:grid-cols-2 xl:grid-cols-4">
                        <label className="flex min-w-0 flex-col gap-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Category</span>
                            <select
                                className="icloud-select h-9 text-sm"
                                value={categoryFilter}
                                onChange={(event) => {
                                    setCategoryFilter(event.target.value);
                                    setGroupFilter('all');
                                }}
                            >
                                <option value="all">All categories</option>
                                {categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                            </select>
                        </label>
                        <label className="flex min-w-0 flex-col gap-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Group</span>
                            <select className="icloud-select h-9 text-sm" value={activeGroupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
                                <option value="all">All groups</option>
                                {groupOptions.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
                            </select>
                        </label>
                        <label className="flex min-w-0 flex-col gap-1.5 xl:col-span-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Find a person</span>
                            <input className="icloud-input h-9 text-sm" type="search" value={nameFilter} onChange={(event) => setNameFilter(event.target.value)} placeholder="Search names" />
                        </label>
                    </div>
                    {totalPeople === 0 ? (
                        <p className="p-5 text-sm text-slate-500">No people have been added yet.</p>
                    ) : visiblePeopleCount === 0 ? (
                        <div className="text-center py-12">
                            <strong className="text-lg font-medium text-[#1d1d1f]">No people match these filters</strong>
                        </div>
                    ) : (
                        <div className="people-directory-table overflow-x-auto">
                            <table className="w-full min-w-[1100px] table-fixed text-left border-collapse">
                                <colgroup>
                                    <col className="w-[32%]" />
                                    <col className="w-[16%]" />
                                    <col className="w-[18%]" />
                                    <col className="w-[18%]" />
                                    <col className="w-[16%]" />
                                </colgroup>
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Name</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Category</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Group</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Subgroup</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                {visibleCategories.map((category) => (
                                    <tbody key={category.value} className="divide-y divide-slate-200/40">
                                        <tr className="bg-slate-50/50">
                                            <th className="px-4 py-2 text-xs font-bold text-slate-600 uppercase tracking-wider" colSpan={5} scope="rowgroup">
                                                {category.label}
                                            </th>
                                        </tr>
                                        {category.groups.map((group) => (
                                            <React.Fragment key={`${category.value}-${group.name}`}>
                                                {category.value === 'barangay' && (
                                                    <tr className="bg-white">
                                                        <th className="px-4 py-2 text-xs font-semibold text-slate-500" colSpan={5} scope="row">
                                                            {group.name} · {group.people.length}
                                                        </th>
                                                    </tr>
                                                )}
                                                {group.people.map((person) => (
                                                    <DirectoryEntry
                                                        key={person.id}
                                                        person={person}
                                                        categoryOptions={categoryOptions}
                                                        barangays={barangays}
                                                        barangaySubgroups={barangaySubgroups}
                                                        consulGroups={consulGroups}
                                                        officialGroups={officialGroups}
                                                    />
                                                ))}
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                ))}
                            </table>
                        </div>
                    )}
                </section>
            </section>
        </DashboardLayout>
    );
}
