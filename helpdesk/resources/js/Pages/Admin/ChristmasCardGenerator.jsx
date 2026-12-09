import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DashboardLayout from '../../Components/DashboardLayout';
import { appUrl } from '../../url';
import { appendCardNames, CARD_COUNT, formatDirectoryGroupNames, isPriorityName, makeCardNames } from './christmasCardNames.js';

const TEMPLATE_WIDTH = 1086;
const TEMPLATE_HEIGHT = 768;
const CARD_LEFT = [16, 368, 720];
const CARD_TOP = [35, 267, 498];
const CARD_WIDTH = [351, 351, 350];
const CARD_HEIGHT = [230, 229, 230];
const EMPTY_NAMES = Array.from({ length: CARD_COUNT }, () => '');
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
    const [names, setNames] = useState(() => [...EMPTY_NAMES]);
    const [pageTemplates, setPageTemplates] = useState({});
    const [sheets, setSheets] = useState([]);
    const [sheetIndex, setSheetIndex] = useState(0);
    const [columnIndex, setColumnIndex] = useState(0);
    const [hasHeaderRow, setHasHeaderRow] = useState(true);
    const [selectedDirectoryGroup, setSelectedDirectoryGroup] = useState('');
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');
    const [isReading, setIsReading] = useState(false);
    const recipientInputs = useRef([]);
    const printRecipientInputs = useRef([]);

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
    const directoryGroups = useMemo(
        () => directory.flatMap((category) => category.groups
            .filter((group) => group.availableForCards !== false)
            .map((group) => ({
                ...group,
                category: category.value,
                categoryLabel: category.label,
                id: `${category.value}::${group.name}`,
            }))),
        [directory],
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
            setNames(makeCardNames(namesFromSheet(importedSheets[0], 0, true)));
        } catch (reason) {
            setSheets([]);
            setFileName('');
            setError(reason instanceof Error ? `Could not read this Excel file: ${reason.message}` : 'Could not read this Excel file.');
        } finally {
            setIsReading(false);
        }
    };

    const updateName = (index, value) => {
        setNames((current) => current.map((name, nameIndex) => nameIndex === index ? value : name));
    };

    const placeImportedName = (index, value) => {
        if (!isPriorityName(value) || index % CARD_COUNT === 0) {
            updateName(index, value);
            return;
        }

        setNames((current) => {
            const next = [...current];
            const newPageStart = next.length;
            next[index] = '';
            next.push(...EMPTY_NAMES);
            next[newPageStart] = value;
            return next;
        });
    };

    const movePriorityNameToPageStart = (index) => {
        setNames((current) => {
            const value = current[index];
            if (!isPriorityName(value) || index % CARD_COUNT === 0) return current;

            const next = [...current];
            const newPageStart = next.length;
            next[index] = '';
            next.push(...EMPTY_NAMES);
            next[newPageStart] = value;
            return next;
        });
    };

    const fillFromExcel = () => setNames(makeCardNames(nameOptions));
    const selectDirectoryGroup = (groupId) => {
        setSelectedDirectoryGroup(groupId);
        const group = directoryGroups.find((candidate) => candidate.id === groupId);
        if (group) {
            setNames((current) => appendCardNames(current, formatDirectoryGroupNames(group)));
        }
    };
    const addPage = () => setNames((current) => [...current, ...EMPTY_NAMES]);
    const clearNames = () => setNames([...EMPTY_NAMES]);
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
                        <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700" aria-live="polite">
                            Cards with names: {namedCardCount}
                        </span>
                        <button className="icloud-btn h-10 px-6 shadow-md" type="button" onClick={() => window.print()}>
                            Print / Save as PDF
                        </button>
                    </div>
                </div>

                <section className="christmas-ui icloud-card overflow-hidden">
                    <div className="p-5 border-b border-slate-200/60">
                        <h2 className="text-base font-bold text-[#1d1d1f]">Import names from Excel</h2>
                        <p className="text-xs text-slate-500 mt-1">Choose a workbook, worksheet, and name column. Names from the first column are placed across as many pages as needed; the workbook stays in your browser.</p>
                    </div>
                    <div className="p-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 items-end">
                        <label className="flex flex-col gap-1.5">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Excel workbook (.xlsx)</span>
                            <input className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={importWorkbook} disabled={isReading} />
                            <a className="text-xs font-medium text-blue-600 hover:text-blue-700" href={appUrl('/public/assets/christmas-card-names-template.xlsx')} download>
                                Download Excel names template
                            </a>
                        </label>
                        {sheets.length > 0 && (
                            <>
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Worksheet</span>
                                    <select className="icloud-select h-10" value={sheetIndex} onChange={(event) => { setSheetIndex(Number(event.target.value)); setColumnIndex(0); }}>
                                        {sheets.map((sheet, index) => <option key={sheet.name} value={index}>{sheet.name}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Name column</span>
                                    <select className="icloud-select h-10" value={columnIndex} onChange={(event) => setColumnIndex(Number(event.target.value))}>
                                        {Array.from({ length: columnCount }, (_, index) => (
                                            <option key={index} value={index}>{headerRow[index]?.trim() || `Column ${index + 1}`}</option>
                                        ))}
                                    </select>
                                </label>
                                <label className="flex items-center gap-2 text-xs text-slate-600 pb-3">
                                    <input type="checkbox" checked={hasHeaderRow} onChange={(event) => setHasHeaderRow(event.target.checked)} />
                                    First row contains column names
                                </label>
                            </>
                        )}
                    </div>
                    {(isReading || fileName || error) && (
                        <div className="px-5 pb-5 text-xs" aria-live="polite">
                            {isReading && <p className="text-slate-500">Reading workbook…</p>}
                            {!isReading && fileName && !error && <p className="text-emerald-700">{fileName} · {nameOptions.length} names available</p>}
                            {error && <p className="text-rose-600" role="alert">{error}</p>}
                        </div>
                    )}
                </section>

                <section className="christmas-ui icloud-card overflow-hidden">
                    <div className="p-5 border-b border-slate-200/60">
                        <h2 className="text-base font-bold text-[#1d1d1f]">Add recipients from the people directory</h2>
                        <p className="text-xs text-slate-500 mt-1">Choose a saved group to automatically add its people to the next available cards. Existing card names are kept.</p>
                    </div>
                    <div className="p-5 flex flex-col gap-3 sm:flex-row sm:items-end">
                        <label className="flex flex-1 flex-col gap-1.5">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Recipient group</span>
                            <select className="icloud-select h-10" value={selectedDirectoryGroup} onChange={(event) => selectDirectoryGroup(event.target.value)}>
                                <option value="">Select a group…</option>
                                {directoryGroups.map((group) => (
                                    <option key={group.id} value={group.id}>
                                        {group.categoryLabel} - {group.name} ({group.names.length})
                                    </option>
                                ))}
                            </select>
                        </label>
                        {directoryGroups.length === 0 && (
                            <p className="text-xs text-slate-500">
                                {hasUnassignedDirectoryEntries
                                    ? 'Some directory entries need a group assignment before they can be added to cards.'
                                    : 'The directory is empty. Add people in Administration → People Directory.'}
                            </p>
                        )}
                    </div>
                </section>

                <section className="christmas-ui icloud-card overflow-hidden">
                    <div className="p-5 border-b border-slate-200/60 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-[#1d1d1f]">Card recipients</h2>
                            <p className="text-xs text-slate-500 mt-1">{pageCount} page{pageCount === 1 ? '' : 's'} · 9 cards per page. Names containing “PB.” start a new page in card 1.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {nameOptions.length > 0 && <button className="icloud-btn-secondary h-9 px-4 text-xs" type="button" onClick={fillFromExcel}>Fill pages from Excel</button>}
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
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor={`christmas-card-name-${nameIndex}`}>Card {cardIndex + 1}</label>
                                <input id={`christmas-card-name-${nameIndex}`} className="icloud-input h-10" value={name} onChange={(event) => updateName(nameIndex, event.target.value)} maxLength={70} placeholder="Type recipient name" />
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
                                onNameBlur={(cardIndex) => movePriorityNameToPageStart((pageIndex * CARD_COUNT) + cardIndex)}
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
                        onNameBlur={(cardIndex) => movePriorityNameToPageStart((pageIndex * CARD_COUNT) + cardIndex)}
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
