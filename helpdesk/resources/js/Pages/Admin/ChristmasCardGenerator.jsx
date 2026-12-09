import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DashboardLayout from '../../Components/DashboardLayout';
import { appUrl } from '../../url';
import {
    appendCardEntries,
    CARD_COUNT,
    compactCardEntries,
    createAllBarangayCaptainsGroup,
    createDirectorySearchEntries,
    fillBlankCardEntries,
    formatDirectoryGroupNames,
    formatDirectoryGroupSources,
    isPriorityName,
    makeCardEntries,
    removeCardEntry,
    searchDirectoryEntries,
    shuffleCardEntries,
} from './christmasCardNames.js';

const TEMPLATE_WIDTH = 1086;
const TEMPLATE_HEIGHT = 768;
const CARD_LEFT = [16, 368, 720];
const CARD_TOP = [35, 267, 498];
const CARD_WIDTH = [351, 351, 350];
const CARD_HEIGHT = [230, 229, 230];
const createEmptyEntries = (count) => Array.from({ length: count }, () => ({ name: '', source: '' }));
const CARD_TEMPLATES = [
    {
        id: 'template-1',
        label: 'Template 1',
        src: '/public/assets/christmas-card-template.png',
        cardBounds: {
            left: CARD_LEFT,
            top: CARD_TOP,
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
        },
    },
    {
        id: 'template-2',
        label: 'Template 2',
        src: '/public/assets/christmas-card-template-2.png',
        cardBounds: {
            left: [17.34, 368.81, 719.98],
            top: [36.84, 266.56, 496.28],
            width: [351.37, 351.37, 352.3],
            height: [229.78, 229.78, 230.4],
        },
    },
];

function cardTemplateForPage(pageTemplates, pageIndex) {
    return CARD_TEMPLATES.find((template) => template.id === pageTemplates[pageIndex]) || CARD_TEMPLATES[0];
}

function cellText(cell) {
    return cell.text || '';
}

function namesFromSheet(sheet, columnIndex, hasHeaderRow) {
    if (!sheet) return [];
    return sheet.rows
        .slice(hasHeaderRow ? 1 : 0)
        .map((row) => String(row[columnIndex] || '').trim())
        .filter(Boolean);
}

function excelSourceLabel(fileName, sheetName, columnName) {
    return ['Excel', fileName, sheetName, columnName].filter(Boolean).join(' · ');
}

function CardSheet({ names, onNameChange, onNameBlur, recipientInputs, pageIndex = 0, template, className = '' }) {
    const { left, top, width, height } = template.cardBounds;

    return (
        <div className={`christmas-print-sheet ${className}`} aria-label="Nine Christmas cards print sheet">
            <img className="christmas-template-image" src={appUrl(template.src)} alt="" />
            {names.map((name, index) => {
                const column = index % 3;
                const row = Math.floor(index / 3);
                return (
                    <React.Fragment key={index}>
                        {!name.trim() && (
                            <div
                                className="christmas-card-whiteout"
                                style={{
                                    left: `${((left[column] - 0.5) / TEMPLATE_WIDTH) * 100}%`,
                                    top: `${((top[row] - 0.5) / TEMPLATE_HEIGHT) * 100}%`,
                                    width: `${((width[column] + 1) / TEMPLATE_WIDTH) * 100}%`,
                                    height: `${((height[row] + 1) / TEMPLATE_HEIGHT) * 100}%`,
                                }}
                                aria-hidden="true"
                            />
                        )}
                        <input
                            ref={(element) => { recipientInputs.current[(pageIndex * CARD_COUNT) + index] = element; }}
                            className="christmas-recipient-name"
                            style={{
                                left: `${5.6 + column * 32.4}%`,
                                top: `${7.35 + row * 30.15}%`,
                            }}
                            aria-label={`Recipient name on card ${index + 1}`}
                            value={name}
                            onChange={(event) => onNameChange(index, event.target.value)}
                            onBlur={() => onNameBlur(index)}
                            maxLength={70}
                        />
                    </React.Fragment>
                );
            })}
        </div>
    );
}

export default function ChristmasCardGenerator({ directory = [] }) {
    const [entries, setEntries] = useState(() => createEmptyEntries(CARD_COUNT));
    const names = useMemo(() => entries.map((entry) => entry.name), [entries]);
    const sources = useMemo(() => entries.map((entry) => entry.source), [entries]);
    const [pageTemplates, setPageTemplates] = useState({});
    const [sheets, setSheets] = useState([]);
    const [sheetIndex, setSheetIndex] = useState(0);
    const [columnIndex, setColumnIndex] = useState(0);
    const [hasHeaderRow, setHasHeaderRow] = useState(true);
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');
    const [isReading, setIsReading] = useState(false);
    const [activeDirectorySearchIndex, setActiveDirectorySearchIndex] = useState(null);
    const recipientInputs = useRef([]);
    const printRecipientInputs = useRef([]);
    const packedPriorityNames = useRef(new Set());
    const pendingNameDeletions = useRef(new Set());

    useEffect(() => {
        document.body.classList.add('christmas-card-print-mode');
        return () => document.body.classList.remove('christmas-card-print-mode');
    }, []);

    const fitRecipientNames = useCallback(() => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        recipientInputs.current.forEach((input, index) => {
            const printInput = printRecipientInputs.current[index];
            if (!input) return;
            input.style.fontSize = '';
            if (!input.value) {
                if (printInput) printInput.style.fontSize = '';
                return;
            }

            const font = window.getComputedStyle(input);
            const baseSize = Number.parseFloat(font.fontSize);
            const availableWidth = input.clientWidth - 2;
            if (!Number.isFinite(baseSize) || availableWidth <= 0) return;

            let textWidth = input.value.length * baseSize * 0.65;
            if (context) {
                context.font = `${font.fontWeight} ${baseSize}px ${font.fontFamily}`;
                textWidth = context.measureText(input.value).width;
            }

            const fittedSize = textWidth > availableWidth
                ? Math.max(1, baseSize * (availableWidth / textWidth) * 0.98)
                : baseSize;
            input.style.fontSize = `${fittedSize}px`;
            if (printInput) printInput.style.fontSize = `${fittedSize}px`;
        });
    }, []);

    useEffect(() => {
        fitRecipientNames();
    }, [fitRecipientNames, names]);

    useEffect(() => {
        const resizeObserver = new ResizeObserver(fitRecipientNames);
        document.querySelectorAll('.christmas-print-sheet').forEach((sheet) => resizeObserver.observe(sheet));

        return () => {
            resizeObserver.disconnect();
        };
    }, [fitRecipientNames]);

    const activeSheet = sheets[sheetIndex];
    const columnCount = Math.max(0, ...(activeSheet?.rows || []).map((row) => row.length));
    const headerRow = hasHeaderRow ? activeSheet?.rows[0] || [] : [];
    const nameOptions = useMemo(
        () => namesFromSheet(activeSheet, columnIndex, hasHeaderRow),
        [activeSheet, columnIndex, hasHeaderRow],
    );
    const directoryGroups = useMemo(() => {
        const groups = directory.flatMap((category) => category.groups
            .filter((group) => group.availableForCards !== false)
            .map((group) => ({
                ...group,
                category: category.value,
                categoryLabel: category.label,
                id: `${category.value}::${group.name}`,
            })));
        const allCaptainsGroup = createAllBarangayCaptainsGroup(directory);

        return allCaptainsGroup ? [allCaptainsGroup, ...groups] : groups;
    }, [directory]);
    const directorySearchEntries = useMemo(
        () => createDirectorySearchEntries(directory),
        [directory],
    );
    const activeDirectorySearchResults = useMemo(
        () => activeDirectorySearchIndex === null
            ? []
            : searchDirectoryEntries(directorySearchEntries, names[activeDirectorySearchIndex]),
        [activeDirectorySearchIndex, directorySearchEntries, names],
    );
    const hasUnassignedDirectoryEntries = directory.some((category) => category.groups
        .some((group) => group.availableForCards === false && group.names.length > 0));
    const pageCount = Math.max(1, Math.ceil(names.length / CARD_COUNT));
    const namedCardCount = names.filter((name) => name.trim().length > 0).length;

    const importWorkbook = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        setError('');
        setIsReading(true);
        try {
            const { default: ExcelJS } = await import('exceljs');
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(await file.arrayBuffer());
            const importedSheets = workbook.worksheets.map((worksheet) => {
                const rows = [];
                worksheet.eachRow({ includeEmpty: false }, (row) => {
                    rows.push(Array.from({ length: worksheet.columnCount }, (_, index) => cellText(row.getCell(index + 1))));
                });
                return { name: worksheet.name, rows };
            }).filter((sheet) => sheet.rows.length > 0);

            if (importedSheets.length === 0) {
                throw new Error('No rows were found in this workbook.');
            }

            setSheets(importedSheets);
            setSheetIndex(0);
            setColumnIndex(0);
            setHasHeaderRow(true);
            setFileName(file.name);
            packedPriorityNames.current.clear();
            pendingNameDeletions.current.clear();
            const source = excelSourceLabel(
                file.name,
                importedSheets[0].name,
                importedSheets[0].rows[0]?.[0]?.trim() || 'Column 1',
            );
            setEntries(makeCardEntries(
                namesFromSheet(importedSheets[0], 0, true).map((name) => ({ name, source })),
            ));
        } catch (reason) {
            setSheets([]);
            setFileName('');
            setError(reason instanceof Error ? `Could not read this Excel file: ${reason.message}` : 'Could not read this Excel file.');
        } finally {
            setIsReading(false);
        }
    };

    const updateName = (index, value) => {
        const currentName = names[index] || '';
        if (currentName.trim() && !value.trim()) {
            pendingNameDeletions.current.add(index);
        } else if (value.trim()) {
            pendingNameDeletions.current.delete(index);
        }

        setEntries((current) => current.map((entry, entryIndex) => entryIndex === index
            ? { ...entry, name: value }
            : entry));
    };

    const placeEntry = (index, entry) => {
        pendingNameDeletions.current.delete(index);
        if (!isPriorityName(entry.name) || index % CARD_COUNT === 0) {
            setEntries((current) => current.map((currentEntry, entryIndex) => entryIndex === index
                ? entry
                : currentEntry));
            return;
        }

        setEntries((current) => {
            const next = [...current];
            const newPageStart = next.length;
            next[index] = { name: '', source: '' };
            next.push(...createEmptyEntries(CARD_COUNT));
            next[newPageStart] = entry;
            return next;
        });
    };

    const placeImportedName = (index, value) => {
        placeEntry(index, {
            name: value,
            source: excelSourceLabel(
                fileName,
                activeSheet?.name,
                headerRow[columnIndex]?.trim() || `Column ${columnIndex + 1}`,
            ),
        });
    };

    const movePriorityNameToPageStart = (index) => {
        setEntries((current) => {
            const entry = current[index];
            if (!isPriorityName(entry.name) || packedPriorityNames.current.has(entry.name) || index % CARD_COUNT === 0) return current;

            const next = [...current];
            const newPageStart = next.length;
            next[index] = { name: '', source: '' };
            next.push(...createEmptyEntries(CARD_COUNT));
            next[newPageStart] = entry;
            return next;
        });
    };

    const handleNameBlur = (index) => {
        if (pendingNameDeletions.current.has(index)) {
            pendingNameDeletions.current.clear();
            setEntries((current) => compactCardEntries(current, packedPriorityNames.current));
            return;
        }

        movePriorityNameToPageStart(index);
    };

    const removeCardName = (index) => {
        pendingNameDeletions.current.clear();
        setEntries((current) => removeCardEntry(current, index, packedPriorityNames.current));
        setActiveDirectorySearchIndex(null);
    };

    const shuffleNames = () => {
        setEntries(shuffleCardEntries(entries, packedPriorityNames.current));
    };

    const fillFromExcel = () => {
        packedPriorityNames.current.clear();
        pendingNameDeletions.current.clear();
        const source = excelSourceLabel(
            fileName,
            activeSheet?.name,
            headerRow[columnIndex]?.trim() || `Column ${columnIndex + 1}`,
        );
        setEntries(makeCardEntries(nameOptions.map((name) => ({ name, source }))));
    };
    const selectDirectoryGroup = (groupId) => {
        const group = directoryGroups.find((candidate) => candidate.id === groupId);
        if (group) {
            const recipientNames = formatDirectoryGroupNames(group);
            const recipientSources = formatDirectoryGroupSources(group);
            const recipients = recipientNames.map((name, index) => ({
                name,
                source: recipientSources[index] || '',
            }));
            if (group.fillBlankSlots) {
                recipients.forEach((entry) => packedPriorityNames.current.add(entry.name));
                setEntries((current) => fillBlankCardEntries(current, recipients));
                return;
            }

            setEntries((current) => appendCardEntries(current, recipients));
        }
    };
    const selectDirectoryEntry = (index, entry) => {
        placeEntry(index, { name: entry.name, source: entry.source });
        setActiveDirectorySearchIndex(null);
    };
    const addPage = () => setEntries((current) => [...current, ...createEmptyEntries(CARD_COUNT)]);
    const clearNames = () => {
        packedPriorityNames.current.clear();
        pendingNameDeletions.current.clear();
        setEntries(createEmptyEntries(CARD_COUNT));
        setActiveDirectorySearchIndex(null);
    };
    const selectPageTemplate = (pageIndex, templateId) => {
        setPageTemplates((current) => ({ ...current, [pageIndex]: templateId }));
    };

    return (
        <>
        <DashboardLayout title="Christmas Card Generator" activePage="christmas-card">
            <section className="christmas-card-page space-y-6">
                <div className="christmas-ui flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-[10px] font-bold text-blue-600 tracking-widest uppercase">Admin Tools</p>
                        <h1 className="text-3xl font-extrabold text-[#1d1d1f] tracking-tight mt-1">Christmas card generator</h1>
                        <p className="text-sm text-slate-500 mt-1">Add a name to each card, then print the 9-card sheet on A4 landscape.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <button className="icloud-btn h-10 px-6 shadow-md" type="button" onClick={() => window.print()}>
                            Print / Save as PDF
                        </button>
                    </div>
                </div>
                <div className="christmas-ui fixed bottom-4 right-4 z-50 rounded-2xl border border-blue-100 bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:bottom-6 sm:right-6" aria-live="polite" aria-atomic="true">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cards with names</p>
                    <p className="mt-0.5 text-xl font-extrabold leading-none text-blue-700">{namedCardCount}</p>
                </div>

                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                    <section className="christmas-ui icloud-card overflow-hidden">
                        <div className="border-b border-slate-200/60 p-4 sm:p-5">
                            <h2 className="text-base font-bold text-[#1d1d1f]">Add recipients from the people directory</h2>
                            <p className="mt-1 text-xs text-slate-500">Choose a saved group to add its people to the next available cards.</p>
                        </div>
                        <div className="p-4 sm:p-5">
                            {directoryGroups.length > 0 ? (
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Recipient group</span>
                                    <select className="icloud-select h-10" value="" onChange={(event) => selectDirectoryGroup(event.target.value)}>
                                        <option value="">Select a group…</option>
                                        {directoryGroups.map((group) => (
                                            <option key={group.id} value={group.id}>
                                                {group.categoryLabel} - {group.name} ({group.names.length})
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ) : (
                                <p className="text-xs text-slate-500">
                                    {hasUnassignedDirectoryEntries
                                        ? 'Some directory entries need a group assignment before they can be added to cards.'
                                        : 'The directory is empty. Add people in Administration → People Directory.'}
                                </p>
                            )}
                            {directoryGroups.length > 0 && (
                                <p className="mt-2 text-xs text-slate-500">Existing card names are kept. Select another group to add more recipients.</p>
                            )}
                        </div>
                    </section>

                    <section className="christmas-ui icloud-card overflow-hidden">
                        <div className="border-b border-slate-200/60 p-4 sm:p-5">
                            <h2 className="text-base font-bold text-[#1d1d1f]">Import names from Excel</h2>
                            <p className="mt-1 text-xs text-slate-500">Choose a workbook, worksheet, and name column. Names are processed in your browser.</p>
                        </div>
                        <div className="p-4 sm:p-5">
                            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Excel workbook (.xlsx)</span>
                                    <input className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={importWorkbook} disabled={isReading} />
                                    <a className="text-xs font-medium text-blue-600 hover:text-blue-700" href={appUrl('/public/assets/christmas-card-names-template.xlsx')} download>
                                        Download Excel names template
                                    </a>
                                </label>
                                {sheets.length > 0 && (
                                    <>
                                        <label className="flex flex-col gap-1.5">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Worksheet</span>
                                            <select className="icloud-select h-10" value={sheetIndex} onChange={(event) => { setSheetIndex(Number(event.target.value)); setColumnIndex(0); }}>
                                                {sheets.map((sheet, index) => <option key={sheet.name} value={index}>{sheet.name}</option>)}
                                            </select>
                                        </label>
                                        <label className="flex flex-col gap-1.5">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Name column</span>
                                            <select className="icloud-select h-10" value={columnIndex} onChange={(event) => setColumnIndex(Number(event.target.value))}>
                                                {Array.from({ length: columnCount }, (_, index) => (
                                                    <option key={index} value={index}>{headerRow[index]?.trim() || `Column ${index + 1}`}</option>
                                                ))}
                                            </select>
                                        </label>
                                        <label className="flex items-center gap-2 text-xs text-slate-600 sm:col-span-2">
                                            <input type="checkbox" checked={hasHeaderRow} onChange={(event) => setHasHeaderRow(event.target.checked)} />
                                            First row contains column names
                                        </label>
                                    </>
                                )}
                            </div>
                            {(isReading || fileName || error) && (
                                <div className="mt-4 text-xs" aria-live="polite">
                                    {isReading && <p className="text-slate-500">Reading workbook…</p>}
                                    {!isReading && fileName && !error && <p className="text-emerald-700">{fileName} · {nameOptions.length} names available</p>}
                                    {error && <p className="text-rose-600" role="alert">{error}</p>}
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                <section className="christmas-ui icloud-card overflow-hidden">
                    <div className="p-5 border-b border-slate-200/60 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-[#1d1d1f]">Card recipients</h2>
                            <p className="text-xs text-slate-500 mt-1">{pageCount} page{pageCount === 1 ? '' : 's'} · 9 cards per page. Names containing “PB.” start a new page in card 1.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {nameOptions.length > 0 && <button className="icloud-btn-secondary h-9 px-4 text-xs" type="button" onClick={fillFromExcel}>Fill pages from Excel</button>}
                            <button className="icloud-btn-secondary h-9 px-4 text-xs" type="button" onClick={shuffleNames} disabled={namedCardCount < 2}>Shuffle names</button>
                            <button className="icloud-btn-secondary h-9 px-4 text-xs" type="button" onClick={addPage}>+ Add page</button>
                            <button className="icloud-btn-secondary h-9 px-4 text-xs" type="button" onClick={clearNames}>Clear names</button>
                        </div>
                    </div>
                    <div className="p-5 space-y-6">
                        {Array.from({ length: pageCount }, (_, pageIndex) => (
                            <div className="space-y-3" key={pageIndex}>
                                <h3 className="text-sm font-bold text-slate-700">Page {pageIndex + 1}</h3>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {names.slice(pageIndex * CARD_COUNT, (pageIndex + 1) * CARD_COUNT).map((name, cardIndex) => {
                                        const nameIndex = (pageIndex * CARD_COUNT) + cardIndex;
                                        return (
                            <div className="rounded-xl border border-slate-200/70 p-3 space-y-2" key={nameIndex}>
                                <div className="flex items-center justify-between gap-2">
                                    <label className="shrink-0 text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor={`christmas-card-name-${nameIndex}`}>Card {cardIndex + 1}</label>
                                    <div className="flex min-w-0 items-center justify-end gap-2">
                                        <span className="truncate text-right text-[10px] text-slate-500" title={sources[nameIndex] || 'Manual entry'}>
                                            {sources[nameIndex] || 'Manual entry'}
                                        </span>
                                        {name.trim() && (
                                            <button
                                                type="button"
                                                className="shrink-0 text-[10px] font-semibold text-rose-600 hover:text-rose-700"
                                                aria-label={`Remove card ${cardIndex + 1} name and shift remaining names`}
                                                title="Remove this name and shift remaining names forward"
                                                data-remove-card-index={nameIndex}
                                                onMouseDown={(event) => event.preventDefault()}
                                                onClick={() => removeCardName(nameIndex)}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <input
                                    id={`christmas-card-name-${nameIndex}`}
                                    className="icloud-input h-10"
                                    value={name}
                                    onChange={(event) => updateName(nameIndex, event.target.value)}
                                    onFocus={() => setActiveDirectorySearchIndex(nameIndex)}
                                    onBlur={(event) => {
                                        if (event.relatedTarget?.dataset?.removeCardIndex !== String(nameIndex)) {
                                            handleNameBlur(nameIndex);
                                        }
                                        setActiveDirectorySearchIndex((current) => current === nameIndex ? null : current);
                                    }}
                                    maxLength={70}
                                    placeholder="Type or search directory"
                                    autoComplete="off"
                                    aria-autocomplete="list"
                                    aria-controls={`christmas-directory-search-${nameIndex}`}
                                />
                                {activeDirectorySearchIndex === nameIndex && name.trim() && (
                                    <div
                                        id={`christmas-directory-search-${nameIndex}`}
                                        className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-sm"
                                        role="listbox"
                                    >
                                        {activeDirectorySearchResults.length > 0
                                            ? activeDirectorySearchResults.map((entry) => (
                                                <button
                                                    key={entry.id}
                                                    type="button"
                                                    className="block w-full px-3 py-2 text-left hover:bg-blue-50"
                                                    role="option"
                                                    aria-selected="false"
                                                    onMouseDown={(event) => event.preventDefault()}
                                                    onClick={() => selectDirectoryEntry(nameIndex, entry)}
                                                >
                                                    <span className="block text-xs font-medium text-slate-800">{entry.displayName}</span>
                                                    <span className="block text-[10px] text-slate-500">{entry.source}</span>
                                                </button>
                                            ))
                                            : <p className="px-3 py-2 text-xs text-slate-500">No directory matches. You can enter a name manually.</p>}
                                    </div>
                                )}
                                {nameOptions.length > 0 && (
                                    <select className="icloud-select h-9 text-xs" aria-label={`Choose an imported name for page ${pageIndex + 1}, card ${cardIndex + 1}`} value="" onChange={(event) => { if (event.target.value) placeImportedName(nameIndex, event.target.value); }}>
                                        <option value="">Choose from imported names…</option>
                                        {nameOptions.map((option, optionIndex) => <option key={`${optionIndex}-${option}`} value={option}>{option}</option>)}
                                    </select>
                                )}
                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="christmas-ui icloud-card p-5">
                    <h2 className="text-base font-bold text-[#1d1d1f]">Print preview</h2>
                    <p className="text-xs text-slate-500 mt-1 mb-4">The printed page is A4 landscape. In print settings, use landscape orientation and 100% scale if available.</p>
                </section>

                <div className="christmas-preview-pages space-y-5">
                    {Array.from({ length: pageCount }, (_, pageIndex) => (
                        <section key={pageIndex} className="space-y-2">
                            <div className="christmas-ui flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-sm font-bold text-slate-600">Page {pageIndex + 1} of {pageCount}</h3>
                                <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                    <span>Design</span>
                                    <select
                                        className="icloud-select h-9"
                                        aria-label={`Design for page ${pageIndex + 1}`}
                                        value={cardTemplateForPage(pageTemplates, pageIndex).id}
                                        onChange={(event) => selectPageTemplate(pageIndex, event.target.value)}
                                    >
                                        {CARD_TEMPLATES.map((template) => (
                                            <option key={template.id} value={template.id}>{template.label}</option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                            <CardSheet
                                names={names.slice(pageIndex * CARD_COUNT, (pageIndex + 1) * CARD_COUNT)}
                                onNameChange={(cardIndex, value) => updateName((pageIndex * CARD_COUNT) + cardIndex, value)}
                                recipientInputs={recipientInputs}
                                onNameBlur={(cardIndex) => handleNameBlur((pageIndex * CARD_COUNT) + cardIndex)}
                                pageIndex={pageIndex}
                                template={cardTemplateForPage(pageTemplates, pageIndex)}
                                className="christmas-screen-preview"
                            />
                        </section>
                    ))}
                </div>
            </section>
        </DashboardLayout>
        {createPortal(
            <div className="christmas-print-document">
                {Array.from({ length: pageCount }, (_, pageIndex) => (
                    <CardSheet
                        key={pageIndex}
                        names={names.slice(pageIndex * CARD_COUNT, (pageIndex + 1) * CARD_COUNT)}
                        onNameChange={(cardIndex, value) => updateName((pageIndex * CARD_COUNT) + cardIndex, value)}
                        onNameBlur={(cardIndex) => handleNameBlur((pageIndex * CARD_COUNT) + cardIndex)}
                        recipientInputs={printRecipientInputs}
                        pageIndex={pageIndex}
                        template={cardTemplateForPage(pageTemplates, pageIndex)}
                        className="christmas-print-sheet--document"
                    />
                ))}
            </div>,
            document.body,
        )}
        </>
    );
}
