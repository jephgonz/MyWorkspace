import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import DashboardLayout from '../../Components/DashboardLayout';
import Collapse from '../../Components/Collapse.jsx';
import { appUrl } from '../../url';
import { createPeopleDirectoryExportRows } from './peopleDirectoryExport.js';

function GroupField({ groupName, setGroupName, groups, formId, disabled = false }) {
    return (
        <select
            className="icloud-select h-8 w-full min-w-[150px] text-sm"
            form={formId}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            disabled={disabled}
            required
        >
            <option value="">Select group</option>
            {groups.map((group) => <option key={group.id || group.name} value={group.value || group.name}>{group.label}</option>)}
        </select>
    );
}

function SubgroupField({ subgroup, setSubgroup, subgroups, formId, disabled = false, required = false }) {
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
            {subgroups.map((option) => <option key={option.name} value={option.name}>{option.label}</option>)}
        </select>
    );
}

const GENDER_OPTIONS = [
    { value: 'M', label: 'Male' },
    { value: 'F', label: 'Female' },
];

function GenderField({ gender, setGender, formId, disabled = false }) {
    return (
        <select
            className="icloud-select h-8 w-full text-sm"
            form={formId}
            value={gender}
            onChange={(event) => setGender(event.target.value)}
            disabled={disabled}
        >
            <option value="">—</option>
            {GENDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
    );
}

function mergeTaxonomyItems(draftItems, savedItems) {
    const draftsById = new Map(draftItems.map((item) => [item.id, item]));

    return savedItems
        .filter((item) => item.id)
        .map((item) => ({ ...item, ...(draftsById.get(item.id) || {}) }));
}

function TaxonomyItemEditor({ item, kind, value, onChange, formId, error, onDeleted }) {
    const deleteForm = useForm({});
    const endpoint = kind === 'group'
        ? `/admin/people-directory/groups/${item.id}/delete`
        : `/admin/people-directory/subgroups/${item.id}/delete`;
    const label = kind === 'group' ? 'group' : 'subgroup';

    return (
        <div className="flex flex-wrap items-start gap-2">
            <div className="min-w-[180px] flex-1">
                <input
                    className="icloud-input h-9 text-sm"
                    form={formId}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    maxLength={100}
                    aria-label={`${label} name`}
                    required
                />
                {error && <p className="mt-1 text-xs text-rose-600" role="alert">{error}</p>}
                {deleteForm.errors.form && <p className="mt-1 text-xs text-rose-600" role="alert">{deleteForm.errors.form}</p>}
            </div>
            <button
                className="h-9 px-2 text-xs font-semibold text-rose-600 hover:text-rose-800 disabled:opacity-50"
                type="button"
                disabled={deleteForm.processing}
                onClick={() => {
                    if (window.confirm(`Delete this ${label}? It can only be deleted when no people use it.`)) {
                        deleteForm.post(appUrl(endpoint), {
                            preserveScroll: true,
                            onSuccess: onDeleted,
                        });
                    }
                }}
            >
                Delete
            </button>
        </div>
    );
}

function TaxonomyCategoryEditor({ category }) {
    const saveFormId = `save-category-${category.value}`;
    const categoryForm = useForm({
        label: category.label,
        groups: category.groups.filter((group) => group.id).map(({ id, label }) => ({ id, label })),
        subgroups: category.subgroups.map(({ id, label }) => ({ id, label })),
    });
    const deleteCategoryForm = useForm({});
    const groupForm = useForm({ label: '' });
    const subgroupForm = useForm({ label: '' });
    const syncTaxonomyItems = (page) => {
        const savedCategory = page.props.categories?.find((item) => item.value === category.value);
        if (!savedCategory) return;

        categoryForm.setData({
            ...categoryForm.data,
            groups: mergeTaxonomyItems(categoryForm.data.groups, savedCategory.groups),
            subgroups: mergeTaxonomyItems(categoryForm.data.subgroups, savedCategory.subgroups),
        });
    };

    return (
        <details className="rounded-xl border border-slate-200/70 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-700">
                {category.label}
                <span className="ml-2 text-xs font-normal text-slate-400">
                    {category.groups.length} groups · {category.subgroups.length} subgroups
                </span>
            </summary>
            <div className="space-y-5 border-t border-slate-200/70 p-4">
                <div>
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Category</p>
                    <div className="flex flex-wrap items-start gap-2">
                        <div className="min-w-[180px] flex-1">
                            <input
                                className="icloud-input h-9 text-sm"
                                form={saveFormId}
                                value={categoryForm.data.label}
                                onChange={(event) => categoryForm.setData('label', event.target.value)}
                                maxLength={100}
                                aria-label={`${category.label} category name`}
                                required
                            />
                            {categoryForm.errors.label && <p className="mt-1 text-xs text-rose-600" role="alert">{categoryForm.errors.label}</p>}
                            {deleteCategoryForm.errors.form && <p className="mt-1 text-xs text-rose-600" role="alert">{deleteCategoryForm.errors.form}</p>}
                        </div>
                        <button
                            className="h-9 px-2 text-xs font-semibold text-rose-600 hover:text-rose-800 disabled:opacity-50"
                            type="button"
                            disabled={deleteCategoryForm.processing}
                            onClick={() => {
                                if (window.confirm('Delete this category and its groups/subgroups? Categories with people assigned cannot be deleted.')) {
                                    deleteCategoryForm.post(appUrl(`/admin/people-directory/categories/${category.value}/delete`), { preserveScroll: true });
                                }
                            }}
                        >
                            Delete category
                        </button>
                    </div>
                </div>

                <div className="space-y-3">
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Groups</h3>
                    {categoryForm.data.groups.map((group, index) => (
                        <TaxonomyItemEditor
                            key={group.id}
                            item={group}
                            kind="group"
                            value={group.label}
                            formId={saveFormId}
                            error={categoryForm.errors[`groups.${index}.label`]}
                            onChange={(label) => categoryForm.setData('groups', categoryForm.data.groups.map((entry, entryIndex) => (
                                entryIndex === index ? { ...entry, label } : entry
                            )))}
                            onDeleted={(page) => syncTaxonomyItems(page)}
                        />
                    ))}
                    {category.groups.filter((group) => !group.id).map((group) => (
                        <p key={group.name} className="text-xs text-slate-500">{group.label} · needs group setup</p>
                    ))}
                    {categoryForm.errors.groups && <p className="text-xs text-rose-600" role="alert">{categoryForm.errors.groups}</p>}
                    <form
                        className="flex flex-wrap items-start gap-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            groupForm.post(appUrl(`/admin/people-directory/categories/${category.value}/groups`), {
                                preserveScroll: true,
                                onSuccess: (page) => {
                                    syncTaxonomyItems(page);
                                    groupForm.reset();
                                },
                            });
                        }}
                    >
                        <div className="min-w-[180px] flex-1">
                            <input
                                className="icloud-input h-9 text-sm"
                                value={groupForm.data.label}
                                onChange={(event) => groupForm.setData('label', event.target.value)}
                                maxLength={100}
                                placeholder="New group name"
                                aria-label={`Add group to ${category.label}`}
                                required
                            />
                            {groupForm.errors.label && <p className="mt-1 text-xs text-rose-600" role="alert">{groupForm.errors.label}</p>}
                            {groupForm.errors.form && <p className="mt-1 text-xs text-rose-600" role="alert">{groupForm.errors.form}</p>}
                        </div>
                        <button className="icloud-btn-secondary h-9 px-3 text-xs" type="submit" disabled={groupForm.processing}>Add group</button>
                    </form>
                </div>

                <div className="space-y-3">
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Subgroups</h3>
                    {categoryForm.data.subgroups.map((subgroup, index) => (
                        <TaxonomyItemEditor
                            key={subgroup.id}
                            item={subgroup}
                            kind="subgroup"
                            value={subgroup.label}
                            formId={saveFormId}
                            error={categoryForm.errors[`subgroups.${index}.label`]}
                            onChange={(label) => categoryForm.setData('subgroups', categoryForm.data.subgroups.map((entry, entryIndex) => (
                                entryIndex === index ? { ...entry, label } : entry
                            )))}
                            onDeleted={(page) => syncTaxonomyItems(page)}
                        />
                    ))}
                    {categoryForm.errors.subgroups && <p className="text-xs text-rose-600" role="alert">{categoryForm.errors.subgroups}</p>}
                    <form
                        className="flex flex-wrap items-start gap-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            subgroupForm.post(appUrl(`/admin/people-directory/categories/${category.value}/subgroups`), {
                                preserveScroll: true,
                                onSuccess: (page) => {
                                    syncTaxonomyItems(page);
                                    subgroupForm.reset();
                                },
                            });
                        }}
                    >
                        <div className="min-w-[180px] flex-1">
                            <input
                                className="icloud-input h-9 text-sm"
                                value={subgroupForm.data.label}
                                onChange={(event) => subgroupForm.setData('label', event.target.value)}
                                maxLength={100}
                                placeholder="New subgroup name"
                                aria-label={`Add subgroup to ${category.label}`}
                                required
                            />
                            {subgroupForm.errors.label && <p className="mt-1 text-xs text-rose-600" role="alert">{subgroupForm.errors.label}</p>}
                            {subgroupForm.errors.form && <p className="mt-1 text-xs text-rose-600" role="alert">{subgroupForm.errors.form}</p>}
                        </div>
                        <button className="icloud-btn-secondary h-9 px-3 text-xs" type="submit" disabled={subgroupForm.processing}>Add subgroup</button>
                    </form>
                </div>
                <form
                    id={saveFormId}
                    onSubmit={(event) => {
                        event.preventDefault();
                        categoryForm.post(appUrl(`/admin/people-directory/categories/${category.value}/save-all`), {
                            preserveScroll: true,
                        });
                    }}
                >
                    {categoryForm.errors.form && <p className="mb-2 text-xs text-rose-600" role="alert">{categoryForm.errors.form}</p>}
                    <button className="icloud-btn h-9 px-4 text-xs" type="submit" disabled={categoryForm.processing}>
                        {categoryForm.processing ? 'Saving…' : 'Save all changes'}
                    </button>
                </form>
            </div>
        </details>
    );
}

function TaxonomyManager({ categories }) {
    const form = useForm({ label: '' });

    return (
        <section className="icloud-card overflow-hidden">
            <div className="border-b border-slate-200/60 p-6">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Directory setup</p>
                <h2 className="mt-1 text-xl font-bold text-[#1d1d1f]">Manage categories, groups &amp; subgroups</h2>
                <p className="mt-1 text-xs text-slate-500">Changes here also update Christmas Cards 2026. Items with people assigned cannot be deleted.</p>
            </div>
            <div className="space-y-4 p-4 sm:p-6">
                <form
                    className="flex flex-wrap items-start gap-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(appUrl('/admin/people-directory/categories'), {
                            preserveScroll: true,
                            onSuccess: () => form.reset(),
                        });
                    }}
                >
                    <div className="min-w-[220px] flex-1">
                        <input
                            className="icloud-input h-10 text-sm"
                            value={form.data.label}
                            onChange={(event) => form.setData('label', event.target.value)}
                            maxLength={100}
                            placeholder="New category name"
                            aria-label="New category name"
                            required
                        />
                        {form.errors.label && <p className="mt-1 text-xs text-rose-600" role="alert">{form.errors.label}</p>}
                        {form.errors.form && <p className="mt-1 text-xs text-rose-600" role="alert">{form.errors.form}</p>}
                    </div>
                    <button className="icloud-btn h-10 px-4 text-xs" type="submit" disabled={form.processing}>Add category</button>
                </form>
                <div className="space-y-2">
                    {categories.map((category) => <TaxonomyCategoryEditor key={category.value} category={category} />)}
                </div>
            </div>
        </section>
    );
}

function DirectoryEntry({ person, categories, categoryOptions, selectedForExport, onSelectionChange, editingLocked = false }) {
    const form = useForm({
        category: person.category,
        group_name: person.group_name,
        subgroup: person.subgroup || '',
        name: person.name,
        birthday: person.birthday || '',
        gender: person.gender || '',
    });
    const formId = `directory-person-${person.id}`;
    const currentCategory = categories.find((category) => category.value === form.data.category);

    useEffect(() => {
        if (!editingLocked && form.errors.form) {
            form.clearErrors('form');
        }
    }, [editingLocked]);

    const updateCategory = (category) => {
        if (editingLocked) {
            form.setError('form', 'Clear the Excel selection before making changes.');
            return;
        }
        form.setData({
            ...form.data,
            category,
            group_name: '',
            subgroup: '',
        });
    };
    const saveEntry = (data) => {
        if (editingLocked) {
            form.setError('form', 'Clear the Excel selection before saving changes.');
            return;
        }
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
                <td className="px-3 py-2 text-center">
                    <input
                        type="checkbox"
                        checked={selectedForExport}
                        onChange={(event) => onSelectionChange([person.id], event.target.checked)}
                        aria-label={`Select ${person.name} for Excel export`}
                    />
                </td>
                <td className="px-4 py-2">
                    <input
                        form={formId}
                        className="icloud-input h-8 text-sm"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        maxLength={200}
                        required
                        readOnly={editingLocked}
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
                        disabled={editingLocked}
                    >
                        {categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                </td>
                <td className="px-4 py-2">
                    <div className="space-y-1">
                        {currentCategory?.groups.length > 0 ? (
                            <GroupField
                                groupName={form.data.group_name}
                                setGroupName={(group_name) => saveEntry({ ...form.data, group_name })}
                                groups={currentCategory.groups}
                                formId={formId}
                                disabled={form.processing || editingLocked}
                            />
                        ) : (
                            <span className="text-sm text-slate-600">{currentCategory?.label || form.data.category}</span>
                        )}
                        {form.processing ? (
                            <span className="block text-[10px] text-slate-400" role="status">Saving this person…</span>
                        ) : form.recentlySuccessful ? (
                            <span className="block text-[10px] text-emerald-600" role="status">Changes saved</span>
                        ) : null}
                    </div>
                </td>
                <td className="px-4 py-2">
                    {currentCategory?.subgroups.length > 0 ? (
                        <SubgroupField
                            subgroup={form.data.subgroup}
                            setSubgroup={(subgroup) => saveEntry({ ...form.data, subgroup })}
                            subgroups={currentCategory.subgroups}
                            formId={formId}
                            disabled={form.processing || editingLocked}
                        />
                    ) : (
                        <span className="text-sm text-slate-400">—</span>
                    )}
                </td>
                <td className="px-4 py-2">
                    <input
                        type="date"
                        form={formId}
                        className="icloud-input h-8 text-sm"
                        value={form.data.birthday}
                        onChange={(event) => saveEntry({ ...form.data, birthday: event.target.value })}
                        aria-label={`Birthday for ${person.name}`}
                        disabled={form.processing || editingLocked}
                    />
                </td>
                <td className="px-4 py-2">
                    <GenderField
                        gender={form.data.gender}
                        setGender={(gender) => saveEntry({ ...form.data, gender })}
                        formId={formId}
                        disabled={form.processing || editingLocked}
                    />
                </td>
                <td className="px-4 py-2 text-right">
                    <form
                        id={formId}
                        className="inline-flex items-center justify-end gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (editingLocked) {
                                form.setError('form', 'Clear the Excel selection before saving changes.');
                                return;
                            }
                            saveEntry(form.data);
                        }}
                    >
                        <button className="text-[11px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest" type="submit" disabled={form.processing || editingLocked}>Save</button>
                        <button
                            className="text-[11px] font-bold text-rose-600 hover:text-rose-800 transition-colors uppercase tracking-widest disabled:opacity-50"
                            type="button"
                            disabled={form.processing || editingLocked}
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
                    <td className="px-4 pb-2 text-xs text-rose-600" colSpan={8} role="alert">
                        {Object.values(form.errors).join(' ')}
                    </td>
                </tr>
            )}
        </>
    );
}

export default function PeopleDirectory({ categories = [], categoryOptions = [] }) {
    const form = useForm({
        category: categories[0]?.value || '',
        group_name: '',
        subgroup: '',
        name: '',
        birthday: '',
        gender: '',
    });
    const [showForm, setShowForm] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [groupFilter, setGroupFilter] = useState('all');
    const [nameFilter, setNameFilter] = useState('');
    const [perPage, setPerPage] = useState(100);
    const [page, setPage] = useState(1);
    const [selectedPeopleIds, setSelectedPeopleIds] = useState(() => new Set());
    const [isExporting, setIsExporting] = useState(false);
    const [exportError, setExportError] = useState('');
    const totalPeople = categories.reduce(
        (total, category) => total + category.groups.reduce((count, group) => count + group.people.length, 0),
        0,
    );
    const groupOptions = useMemo(
        () => categories
            .filter((category) => categoryFilter === 'all' || category.value === categoryFilter)
            .flatMap((category) => category.groups
                .filter((group) => group.people.length > 0)
                .map((group) => ({
                    id: `${category.value}::${group.value || group.name}`,
                    label: ['officials', 'consuls'].includes(category.value)
                        ? `${category.label} - ${group.label}`
                        : category.value === 'barangay'
                            ? `${category.label} · ${group.label}`
                            : category.groups.length === 1
                                ? category.label
                                : `${category.label} · ${group.label}`,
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
                    .filter((group) => activeGroupFilter === 'all' || `${category.value}::${group.value || group.name}` === activeGroupFilter)
                    .map((group) => ({
                        ...group,
                        people: group.people.filter((person) => person.name.toLocaleLowerCase().includes(query)),
                    }))
                    .filter((group) => group.people.length > 0),
            }))
            .filter((category) => category.groups.length > 0);
    }, [categories, categoryFilter, activeGroupFilter, nameFilter]);

    useEffect(() => {
        setPage(1);
    }, [categoryFilter, activeGroupFilter, nameFilter, perPage]);

    const visiblePeopleCount = visibleCategories.reduce(
        (total, category) => total + category.groups.reduce((count, group) => count + group.people.length, 0),
        0,
    );
    const flatVisiblePeople = useMemo(
        () => visibleCategories.flatMap((category) => category.groups.flatMap((group) => group.people)),
        [visibleCategories],
    );
    const effectivePerPage = perPage === 0 ? Math.max(flatVisiblePeople.length, 1) : perPage;
    const totalPageCount = Math.max(1, Math.ceil(flatVisiblePeople.length / effectivePerPage));
    const currentPage = Math.min(Math.max(1, page), totalPageCount);
    const pagedPeople = useMemo(
        () => flatVisiblePeople.slice((currentPage - 1) * effectivePerPage, currentPage * effectivePerPage),
        [flatVisiblePeople, currentPage, effectivePerPage],
    );
    const pagedPeopleIds = useMemo(() => new Set(pagedPeople.map((person) => person.id)), [pagedPeople]);
    const visiblePeopleIds = pagedPeople.map((person) => person.id);
    const pagedCategories = useMemo(
        () => visibleCategories
            .map((category) => ({
                ...category,
                groups: category.groups
                    .map((group) => ({
                        ...group,
                        pagePeople: group.people.filter((person) => pagedPeopleIds.has(person.id)),
                    }))
                    .filter((group) => group.pagePeople.length > 0),
            }))
            .filter((category) => category.groups.length > 0),
        [visibleCategories, pagedPeopleIds],
    );
    const selectedExportRows = createPeopleDirectoryExportRows(categories, selectedPeopleIds);
    const selectedCategory = categories.find((category) => category.value === form.data.category);

    const updatePeopleSelection = (personIds, selected) => {
        setSelectedPeopleIds((current) => {
            const next = new Set(current);
            personIds.forEach((personId) => {
                if (selected) next.add(personId);
                else next.delete(personId);
            });
            return next;
        });
    };

    const exportSelectedPeople = async () => {
        setExportError('');
        setIsExporting(true);
        try {
            const { default: ExcelJS } = await import('exceljs');
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('People');
            worksheet.columns = [
                { header: 'Name', key: 'name', width: 35 },
                { header: 'Category', key: 'category', width: 24 },
                { header: 'Group', key: 'group', width: 30 },
                { header: 'Subgroup', key: 'subgroup', width: 24 },
                { header: 'Birthday', key: 'birthday', width: 14 },
                { header: 'Gender', key: 'gender', width: 10 },
            ];
            worksheet.addRows(selectedExportRows);
            worksheet.getRow(1).font = { bold: true };
            worksheet.autoFilter = 'A1:F1';
            worksheet.views = [{ state: 'frozen', ySplit: 1 }];

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `people-directory-${new Date().toISOString().slice(0, 10)}.xlsx`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
        } catch (reason) {
            setExportError(reason instanceof Error
                ? `Could not create the Excel file: ${reason.message}`
                : 'Could not create the Excel file.');
        } finally {
            setIsExporting(false);
        }
    };

    useEffect(() => {
        if (categories.length === 0) return;
        if (!selectedCategory) {
            form.setData({
                ...form.data,
                category: categories[0]?.value || '',
                group_name: '',
                subgroup: '',
            });
            return;
        }

        const groupExists = selectedCategory.groups.some((group) => (group.value || group.name) === form.data.group_name);
        const subgroupExists = selectedCategory.subgroups.some((subgroup) => subgroup.name === form.data.subgroup);
        if ((!groupExists && form.data.group_name) || (!subgroupExists && form.data.subgroup)) {
            form.setData({
                ...form.data,
                group_name: groupExists ? form.data.group_name : '',
                subgroup: subgroupExists ? form.data.subgroup : '',
            });
        }
    }, [categories, form.data, selectedCategory]);

    useEffect(() => {
        if (categoryFilter !== 'all' && !categories.some((category) => category.value === categoryFilter)) {
            setCategoryFilter('all');
            setGroupFilter('all');
        }
    }, [categories, categoryFilter]);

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
                    <p className="mt-1 text-sm text-slate-500">Manage card recipients by category, group, and subgroup.</p>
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
                                className={`people-directory-add-form grid min-w-0 grid-cols-1 items-end gap-4 ${selectedCategory?.subgroups.length ? 'xl:grid-cols-7' : 'xl:grid-cols-6'}`}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post(appUrl('/admin/people-directory'), {
                                        preserveScroll: true,
                                        onSuccess: () => form.setData({ ...form.data, name: '', birthday: '', gender: '' }),
                                    });
                                }}
                            >
                                <label className="flex min-w-0 flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Category</span>
                                    <select className="icloud-select h-10" value={form.data.category} onChange={(event) => updateCategory(event.target.value)}>
                                        {categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                </label>
                                {selectedCategory?.groups.length > 0 && (
                                    <label className="flex min-w-0 flex-col gap-1.5">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Group</span>
                                        <GroupField
                                            groupName={form.data.group_name}
                                            setGroupName={(group_name) => form.setData('group_name', group_name)}
                                            groups={selectedCategory.groups}
                                        />
                                    </label>
                                )}
                                {selectedCategory && selectedCategory.groups.length === 0 && (
                                    <p className="text-xs text-slate-500 xl:col-span-full" role="status">
                                        Add a group to this category in Directory setup before adding people.
                                    </p>
                                )}
                                {selectedCategory?.subgroups.length > 0 && (
                                    <label className="flex min-w-0 flex-col gap-1.5">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Subgroup</span>
                                        <SubgroupField
                                            subgroup={form.data.subgroup}
                                            setSubgroup={(subgroup) => form.setData('subgroup', subgroup)}
                                            subgroups={selectedCategory.subgroups}
                                            required
                                        />
                                    </label>
                                )}
                                <label className="flex min-w-0 flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Name</span>
                                    <input className="icloud-input h-10" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} maxLength={200} placeholder="Person’s full name" required />
                                </label>
                                <label className="flex min-w-0 flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Birthday</span>
                                    <input
                                        type="date"
                                        className="icloud-input h-10"
                                        value={form.data.birthday}
                                        onChange={(event) => form.setData('birthday', event.target.value)}
                                        aria-label="Birthday (optional)"
                                    />
                                </label>
                                <label className="flex min-w-0 flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Gender</span>
                                    <select
                                        className="icloud-select h-10"
                                        value={form.data.gender}
                                        onChange={(event) => form.setData('gender', event.target.value)}
                                        aria-label="Gender (optional)"
                                    >
                                        <option value="">—</option>
                                        {GENDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                </label>
                                <button className="icloud-btn h-10 w-full min-w-0 whitespace-nowrap px-3 text-xs" type="submit" disabled={form.processing || !selectedCategory?.groups.length}>Add to directory</button>
                                {Object.keys(form.errors).length > 0 && (
                                    <p className="text-xs text-rose-600 md:col-span-full" role="alert">
                                        {Object.values(form.errors).join(' ')}
                                    </p>
                                )}
                            </form>
                        </div>
                    </Collapse>
                </section>

                <TaxonomyManager categories={categories} />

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
                        <label className="flex min-w-0 flex-col gap-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Show per page</span>
                            <select
                                className="icloud-select h-9 text-sm"
                                value={perPage}
                                onChange={(event) => setPerPage(Number(event.target.value))}
                            >
                                {[25, 50, 100, 200, 500].map((option) => <option key={option} value={option}>{option}</option>)}
                                <option value={0}>All</option>
                            </select>
                        </label>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 px-4 py-3">
                        <p className="text-xs text-slate-600" aria-live="polite">
                            {selectedExportRows.length} {selectedExportRows.length === 1 ? 'person' : 'people'} selected for Excel
                            {selectedExportRows.length > 0 && <span className="ml-2 font-semibold text-amber-600">· editing locked while people are selected</span>}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                className="icloud-btn-secondary h-9 px-3 text-xs"
                                type="button"
                                onClick={() => updatePeopleSelection(visiblePeopleIds, true)}
                                disabled={visiblePeopleIds.length === 0}
                            >
                                Select visible
                            </button>
                            <button
                                className="icloud-btn-secondary h-9 px-3 text-xs"
                                type="button"
                                onClick={() => updatePeopleSelection([...selectedPeopleIds], false)}
                                disabled={selectedPeopleIds.size === 0}
                            >
                                Clear selection
                            </button>
                            <button
                                className="icloud-btn h-9 px-4 text-xs"
                                type="button"
                                onClick={exportSelectedPeople}
                                disabled={isExporting || selectedExportRows.length === 0}
                            >
                                {isExporting ? 'Preparing Excel…' : 'Download selected as Excel'}
                            </button>
                        </div>
                        {exportError && <p className="w-full text-xs text-rose-600" role="alert">{exportError}</p>}
                    </div>
                    {totalPeople === 0 ? (
                        <p className="p-5 text-sm text-slate-500">No people have been added yet.</p>
                    ) : visiblePeopleCount === 0 ? (
                        <div className="text-center py-12">
                            <strong className="text-lg font-medium text-[#1d1d1f]">No people match these filters</strong>
                        </div>
                    ) : (
                        <div className="people-directory-table overflow-x-auto">
                            <table className="w-full min-w-[1400px] table-fixed text-left border-collapse">
                                <colgroup>
                                    <col className="w-[4%]" />
                                    <col className="w-[22%]" />
                                    <col className="w-[11%]" />
                                    <col className="w-[14%]" />
                                    <col className="w-[14%]" />
                                    <col className="w-[13%]" />
                                    <col className="w-[12%]" />
                                    <col className="w-[10%]" />
                                </colgroup>
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-3 py-3 text-center" scope="col">
                                            <input
                                                type="checkbox"
                                                checked={visiblePeopleIds.length > 0 && visiblePeopleIds.every((personId) => selectedPeopleIds.has(personId))}
                                                ref={(input) => {
                                                    if (input) {
                                                        const selectedVisibleCount = visiblePeopleIds.filter((personId) => selectedPeopleIds.has(personId)).length;
                                                        input.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visiblePeopleIds.length;
                                                    }
                                                }}
                                                onChange={(event) => updatePeopleSelection(visiblePeopleIds, event.target.checked)}
                                                aria-label="Select all visible people for Excel export"
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Name</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Category</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Group</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Subgroup</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Birthday</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gender</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                {pagedCategories.map((category) => (
                                    <tbody key={category.value} className="divide-y divide-slate-200/40">
                                        <tr className="bg-slate-50/50">
                                            <th className="px-4 py-2 text-xs font-bold text-slate-600 uppercase tracking-wider" colSpan={8} scope="rowgroup">
                                                {category.label}
                                            </th>
                                        </tr>
                                        {category.groups.map((group) => (
                                            <React.Fragment key={group.id || `${category.value}-${group.value || group.name}`}>
                                                <tr className="bg-white">
                                                    <td className="px-3 py-2 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={group.pagePeople.every((person) => selectedPeopleIds.has(person.id))}
                                                            ref={(input) => {
                                                                if (input) {
                                                                    const selectedGroupCount = group.pagePeople.filter((person) => selectedPeopleIds.has(person.id)).length;
                                                                    input.indeterminate = selectedGroupCount > 0 && selectedGroupCount < group.pagePeople.length;
                                                                }
                                                            }}
                                                            onChange={(event) => updatePeopleSelection(group.pagePeople.map((person) => person.id), event.target.checked)}
                                                            aria-label={`Select all ${group.label} people on this page for Excel export`}
                                                        />
                                                    </td>
                                                    <th className="px-4 py-2 text-xs font-semibold text-slate-500" colSpan={7} scope="row">
                                                        {group.label} · {group.pagePeople.length}
                                                        {group.people.length !== group.pagePeople.length && <span className="font-normal text-slate-400"> of {group.people.length}</span>}
                                                    </th>
                                                </tr>
                                                {group.pagePeople.map((person) => (
                                                    <DirectoryEntry
                                                        key={person.id}
                                                        person={person}
                                                        categories={categories}
                                                        categoryOptions={categoryOptions}
                                                        selectedForExport={selectedPeopleIds.has(person.id)}
                                                        onSelectionChange={updatePeopleSelection}
                                                        editingLocked={selectedPeopleIds.size > 0}
                                                    />
                                                ))}
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                ))}
                            </table>
                        </div>
                    )}
                    {totalPageCount > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 px-4 py-3">
                            <p className="text-xs text-slate-500" aria-live="polite">
                                Page {currentPage} of {totalPageCount} · showing {pagedPeople.length} of {visiblePeopleCount} people
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    className="icloud-btn-secondary h-9 px-3 text-xs"
                                    type="button"
                                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                                    disabled={currentPage <= 1}
                                >
                                    ← Previous
                                </button>
                                <button
                                    className="icloud-btn-secondary h-9 px-3 text-xs"
                                    type="button"
                                    onClick={() => setPage((current) => Math.min(totalPageCount, current + 1))}
                                    disabled={currentPage >= totalPageCount}
                                >
                                    Next →
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </section>
        </DashboardLayout>
    );
}
