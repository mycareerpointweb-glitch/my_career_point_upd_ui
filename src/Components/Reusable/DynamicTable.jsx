import React, { useState, useEffect, useRef } from 'react';
import '../../Styles/Reusable/DynamicTable.css';
import {
    AlertTriangle, Edit, FileText, Trash2, Plus, Search, 
    CheckCircle, XOctagon, ListChecks, 
    Upload, // Icon for Import
    Download, // Icon for Export
    UserX,
    UserCheck, // Icon for Suspend/Reactivate
} from 'lucide-react';

// Import Excel/File-Saving libraries
// Make sure to install these: npm install xlsx file-saver
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { FaUnlock } from 'react-icons/fa';


/**
 * DynamicTable - Reusable data table with automatic Column Visibility Control
 */
const DynamicTable = ({
    data,
    userRole,
    onEdit,
    onDelete,
    onSearch,
    onStatusChange,
    columnOrder, // Used for both column ordering and defining all possible columns
    title,
    onAddNew,
    customDescription,

    // --- Import/Export Props ---
    onDataImported, // Callback for when a file is imported. Receives data as JSON.
    unfilteredData, // Optional: Full dataset for the "Export Without Filters" option

    // --- NEW: Suspend/Reactivate Prop ---
    onSuspendReactivate, // Handler for Suspend/Reactivate action
    // --- END NEW PROP ---

    // Row Click Props
    onRowClick, // Handler function to be called on row click
    onRowClickable = false, // Flag to enable row clicking behavior
    selectedRowId = null, // ID of the currently selected row for highlighting
    
    // STANDARD ROW FILTER PROPS 
    filterDefinitions = {},
    activeFilters = {},
    onFilterChange,
    
    pillColumns = []
}) => {
    // State to track which custom dropdown is currently open (for standard filters)
    const [openFilterKey, setOpenFilterKey] = useState(null);
    
    // --- STATE: Column Visibility Filter ---
    const [openVisibilityFilter, setOpenVisibilityFilter] = useState(false);
    
    // --- Export Dropdown State ---
    const [isExportOpen, setIsExportOpen] = useState(false);

    // --- COLUMN DISCOVERY: Automatically derive all keys ---
    const hasData = data && data.length > 0;
    const allDefinedKeys = columnOrder || (hasData ? Object.keys(data[0]) : []);

    // Initialize active visible columns: start with ALL defined keys (DEFAULT BEHAVIOR)
    const [activeVisibleColumns, setActiveVisibleColumns] = useState(allDefinedKeys);
    // --------------------------------------------------------

    // Ref for the column visibility dropdown to handle outside clicks
    const visibilityFilterRef = useRef(null);
    
    // --- Refs for Import/Export ---
    const exportMenuRef = useRef(null);
    const importInputRef = useRef(null);
    
    // Handle clicks outside the visibility dropdown to close it
    useEffect(() => {
        function handleClickOutside(event) {
            if (visibilityFilterRef.current && !visibilityFilterRef.current.contains(event.target)) {
                setOpenVisibilityFilter(false);
            }
            // Close export menu on outside click
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setIsExportOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [visibilityFilterRef, exportMenuRef]);


    if (!data) {
        return (
          <div className="DT_no-data-container">
            <AlertTriangle size={18} />
            <p className="DT_no-data-text">No data to display for {title}.</p>
          </div>
        );
    }
    
    const noResults = data.length === 0;
    
    // Normalize keys for safe comparison
    const normalizeKey = (key) => key.toLowerCase().trim();

    // Convert camelCase/snake_case → readable header (Fallback only)
    const formatHeader = (key) =>
        key
            .replace(/_/g, ' ')
            .replace(/([A-Z])/g, ' $1')
            .trim()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
            
    // --- COLUMN VISIBILITY LOGIC (Filters the master list based on state) ---
    let columnsToDisplay = [];
    
    allDefinedKeys.forEach(key => {
        if (activeVisibleColumns.includes(key)) {
            columnsToDisplay.push(key);
        }
    });
    
    // Final array of columns to iterate over for rendering
    const columns = columnsToDisplay; 
    // --- END COLUMN VISIBILITY LOGIC ---

    // =========================================================================
    // MODIFIED ACTION COLUMN LOGIC FOR MUTUAL EXCLUSIVITY
    // =========================================================================
    
    // 1. Check if any Edit/Delete/Suspend actions are present
    const hasEditDeleteActions = (onEdit || onDelete || onSuspendReactivate); 

    // 2. Check if Approval action is present
    const hasApprovalActions = onStatusChange;

    // 3. Determine which action column should be displayed
    // Show the Actions column if any of its handlers are present.
    const showActionsColumn = hasEditDeleteActions;
    
    // Show the Approval Actions column ONLY if it's present AND the Actions column is NOT present.
    const showApprovalActionsColumn = hasApprovalActions && !showActionsColumn;
    
    // We still need this flag for button rendering inside the Actions column
    const hasSuspendAction = onSuspendReactivate;
    // =========================================================================

    const filterKeys = Object.keys(filterDefinitions);
    const hasFilters = filterKeys.length > 0 && onFilterChange;
    const shouldDisplayVisibilityFilter = allDefinedKeys.length > 0;

    // Generate safe CSS-friendly column class
    const getColumnClassName = (key) =>
        `DT_column-${normalizeKey(key).replace(/[^a-z0-9_]/g, '')}`;

    // Format one cell
    const formatCellData = (key, value) => {
        if (value == null) return '';
        
        const isPillColumn = pillColumns
            .map((col) => normalizeKey(col))
            .includes(normalizeKey(key));

        if (isPillColumn) {
            const items = Array.isArray(value)
                ? value
                : String(value)
                    .split(',')
                    .map((i) => i.trim())
                    .filter((i) => i.length > 0);

            return (
                <div className="DT_multi-pill-container">
                    {items.map((item, index) => {
                        const classValue = item
                            .toLowerCase()
                            .replace(/\s/g, '-')
                            .replace(/[^a-z0-9-]/g, '');
                        return (
                            <span key={index} className={`DT_pill DT_pill-${classValue}`}>
                                {item}
                            </span>
                        );
                    })}
                </div>
            );
        }

        return value;
    };
    
    // --- Individual Column Toggle Handler ---
    const handleColumnVisibilityToggle = (columnKey) => {
        
        setActiveVisibleColumns(prev => {
            if (prev.includes(columnKey)) {
                // Deselect the column
                return prev.filter(key => key !== columnKey);
            } else {
                // Select the column
                return [...prev, columnKey];
            }
        });
    };
    
    // --- Select All / Deselect All Toggle Handler ---
    const handleAllColumnsToggle = () => {
        const isAllSelected = activeVisibleColumns.length === allDefinedKeys.length;

        setActiveVisibleColumns(prev => {
            if (isAllSelected) {
                // Deselect All: set to empty array
                return [];
            } else {
                // Select All: set to all defined keys
                return allDefinedKeys;
            }
        });
    };
    // ----------------------------------------------------

    // Helper to calculate the display name for the column selector header
    const getVisibilityFilterHeader = () => {
        if (activeVisibleColumns.length === allDefinedKeys.length) {
            return "All Columns";
        }
        if (activeVisibleColumns.length === 0) {
            return "No Columns Selected";
        }
        // Show count if some are selected
        return `${activeVisibleColumns.length} of ${allDefinedKeys.length} Columns`;
    }
    
    // Row Click Handler - MODIFIED TO PASS ENTIRE ROW OBJECT AND LOG
    const handleInternalRowClick = (row) => {
        if (onRowClickable && onRowClick) {
            console.log("DynamicTable: Row click detected. Attempting to call onRowClick with row data:", row); // <-- NEW DEBUG LOG
            
            // Priority for returned ID: 'id', 'code', 'user_id', 'material_id', then the first key.
            const rowId = getRowUniqueId(row);
            
            if (rowId) {
                // Call the provided onRowClick (which is handleRowSelect in Batches.jsx)
                onRowClick(rowId); // Still passing ID, as Batches.jsx expects ID
            } else {
                console.warn("DynamicTable: Row clicked but no identifiable ID found. Cannot call onRowClick/onRowSelect.");
            }
        }
    };
// ...
    
    // Helper to get the row's unique ID for comparison
    const getRowUniqueId = (row) => {
        return row.id || row.code || row.user_id || row.material_id || null;
    };


    // --- Handle Export Logic ---
    const handleExport = (withFilters) => {
        const dataToExport = withFilters ? data : unfilteredData;

        if (!dataToExport || dataToExport.length === 0) {
            alert('No data to export.');
            return;
        }

        // Use columnOrder if available, otherwise just use keys from first row
        const keysToExport = columnOrder || Object.keys(dataToExport[0]);

        // Filter data to only include keys from columnOrder
        const formattedData = dataToExport.map(row => {
            let newRow = {};
            keysToExport.forEach(key => {
                newRow[formatHeader(key)] = row[key]; // Use formatted header as key
            });
            return newRow;
        });

        const worksheet = XLSX.utils.json_to_sheet(formattedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

        // Create buffer
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        
        // Create a Blob
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
        
        // Use file-saver to download
        saveAs(blob, `${title || 'data'}_${withFilters ? 'filtered' : 'all'}.xlsx`);

        setIsExportOpen(false); // Close menu
    };
    
    // --- Handle Import Logic ---
    const handleFileImport = (e) => {
        const file = e.target.files[0];
        if (!file || !onDataImported) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = event.target.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet);
                
                // Pass the imported data up to the parent component
                onDataImported(json);
            } catch (error) {
                console.error("Error reading import file:", error);
                alert("Failed to import file. Please check the file format.");
            }
            
            // Reset file input so the same file can be loaded again
            if (importInputRef.current) {
                importInputRef.current.value = null;
            }
        };
        reader.readAsBinaryString(file);
    };


    return (
        <div className="DT_main-container">
            
            {/* ROW 1: HEADER, SEARCH, ADD NEW, IMPORT/EXPORT */}
            <div className="DT_header-row">
                {title && (
                    <h2 className="DT_title-header DT_header-title">
                        {title}
                    </h2>
                )}

                {(onSearch || onAddNew || onDataImported) && (
                    <div className="DT_controls-group DT_top-controls">
                        {onSearch && (
                            <div className="DT_search-container">
                                <Search size={16} className="DT_search-icon" />
                                <input
                                    type="text"
                                    placeholder={`Search ${title || 'Data'}...`}
                                    onChange={(e) => onSearch(e.target.value)}
                                    className="DT_search-input"
                                />
                            </div>
                        )}
                        
                        {/* --- Import Button --- */}
                        

                        {/* --- Add New Button --- */}
                        {onAddNew && (userRole === 'teacher' || ((userRole==='admin' || userRole === 'super admin' ) && title==="Institutions") )&& (
                            <button onClick={onAddNew} className="DT_add-new-btn">
                                <Plus size={18} /> Add New {title}
                            </button>
                        )}
                        {onDataImported && (
                            <>
                                <button 
                                    onClick={() => importInputRef.current && importInputRef.current.click()} 
                                    className="DT_action-btn DT_import-btn"
                                >
                                    <Upload size={18} /> Import
                                </button>
                                <input 
                                    type="file" 
                                    ref={importInputRef} 
                                    onChange={handleFileImport}
                                    style={{ display: 'none' }}
                                    accept=".xlsx, .xls"
                                />
                            </>
                        )}
                        
                        {/* --- Export Button & Dropdown --- */}
                        <div className="DT_export-container" ref={exportMenuRef}>
                            <button 
                                onClick={() => setIsExportOpen(!isExportOpen)} 
                                className="DT_action-btn DT_export-btn"
                            >
                                <Download size={18} /> Export
                            </button>
                            
                            {isExportOpen && (
                                <div className="DT_export-menu">
                                    <div 
                                        className="DT_export-option" 
                                        onClick={() => handleExport(true)}
                                    >
                                        With Filters
                                    </div>
                                    <div 
                                        className={`DT_export-option ${!unfilteredData ? 'DT_disabled' : ''}`}
                                        onClick={() => unfilteredData && handleExport(false)}
                                        title={!unfilteredData ? "Unfiltered data not provided to table" : "Export all data"}
                                    >
                                        Without Filters
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            
            {/* ROW 2: DYNAMIC CUSTOM FILTER DROPDOWNS (INCLUDING COLUMN VISIBILITY) */}
            {(hasFilters || shouldDisplayVisibilityFilter) && (
                <div className="DT_filter-row">
                    
                {customDescription ? <p>{customDescription}</p> : <p>** filters for below Table ** </p> }
                <div className='DT_filter_flexy'>
                    
                    {/* COLUMN VISIBILITY FILTER (Styled to match other filters) */}
                    {shouldDisplayVisibilityFilter && (
                        <div className="DT_filter-container" ref={visibilityFilterRef}>
                            {/* Dropdown Header */}
                            <div 
                                className={`DT_custom-dropdown-select ${openVisibilityFilter ? 'DT_dropdown-open' : ''}`}
                                onClick={() => setOpenVisibilityFilter(!openVisibilityFilter)}
                                aria-haspopup="listbox"
                                aria-expanded={openVisibilityFilter}
                                tabIndex="0"
                            >
                                <div className="DT_custom-dropdown-value DT_flex-start">
                                    <ListChecks size={18} style={{ marginRight: '8px' }} />
                                    {getVisibilityFilterHeader()}
                                </div>
                                <div className="DT_custom-dropdown-arrow">
                                    &#9662;
                                </div>
                            </div>
                            
                            {/* Dropdown Menu */}
                            {openVisibilityFilter && (
                                <div className="DT_custom-dropdown-menu"> 
                                    
                                    {/* Select All / Deselect All Option */}
                                    <div 
                                        className="DT_custom-dropdown-option DT_select-all"
                                        onClick={handleAllColumnsToggle}
                                        style={{ borderBottom: '1px solid #eee', paddingBottom: '8px', marginBottom: '8px', fontWeight: 'bold' }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={activeVisibleColumns.length === allDefinedKeys.length}
                                            readOnly 
                                            className="DT_column-checkbox"
                                        />
                                        <span className="DT_column-label">
                                            {activeVisibleColumns.length === allDefinedKeys.length ? 'Deselect All' : 'Select All'}
                                        </span>
                                    </div>

                                    {/* Individual Column Options */}
                                    {allDefinedKeys.map((key) => { 
                                        const label = formatHeader(key); 

                                        return (
                                            <div 
                                                key={key} 
                                                className={`DT_custom-dropdown-option ${activeVisibleColumns.includes(key) ? 'DT_active-option' : ''}`}
                                                onClick={() => handleColumnVisibilityToggle(key)}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={activeVisibleColumns.includes(key)}
                                                    readOnly 
                                                    className="DT_column-checkbox"
                                                />
                                                <span className="DT_column-label">{label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* EXISTING: Standard Row Filters */}
                    {hasFilters && filterKeys.map(columnKey => (
                            <div key={columnKey} className="DT_filter-container">
                                <div
                                    className={`DT_custom-dropdown-select ${openFilterKey === columnKey ? 'DT_dropdown-open' : ''}`}
                                    onClick={() => setOpenFilterKey(openFilterKey === columnKey ? null : columnKey)}
                                    aria-haspopup="listbox"
                                    aria-expanded={openFilterKey === columnKey}
                                    tabIndex="0"
                                >
                                    <div className="DT_custom-dropdown-value">
                                        {filterDefinitions[columnKey].find(opt => opt.value === (activeFilters[columnKey] || ''))?.label || formatHeader(columnKey)}
                                    </div>
                                    <div className="DT_custom-dropdown-arrow">
                                        &#9662;
                                    </div>
                                </div>
                                
                                {openFilterKey === columnKey && (
                                    <div className="DT_custom-dropdown-menu">
                                        {filterDefinitions[columnKey].map((option) => (
                                            <div
                                                key={option.value}
                                                className={`DT_custom-dropdown-option ${option.value === activeFilters[columnKey] ? 'DT_active-option' : ''}`}
                                                onClick={() => {
                                                    onFilterChange(columnKey, option.value);
                                                    setOpenFilterKey(null);
                                                }}
                                                role="option"
                                                aria-selected={option.value === activeFilters[columnKey]}
                                            >
                                                {option.label}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            <div className='DT_table-wrapper  '>
                <div className="DT_Table-wrapper-container">
                    <table className="DT_table">
                        {/* TABLE HEAD */}
                        <thead className="DT_table-head">
                            <tr>
                                {columns.map((key) => {
                                    const label = formatHeader(key); 

                                    return (
                                        <th key={key} className={`DT_th-cell ${getColumnClassName(key)}`}>
                                            <div className="DT_th-content-wrapper">
                                                {label}
                                            </div>
                                        </th>
                                    );
                                })}
                                
                                {/* MODIFIED: Show Approval Actions ONLY if no Edit/Delete/Suspend actions are present */}
                                {showApprovalActionsColumn && <th className="DT_th-cell DT_column-approval-actions">Approval Actions</th>}
                                
                                {/* MODIFIED: Show Actions column if any Edit/Delete/Suspend actions are present */}
                                {showActionsColumn && <th className="DT_th-cell DT_column-actions">Actions</th>}
                            </tr>
                        </thead>
                        
                        {/* CONDITIONAL TABLE BODY */}
                        {noResults ? (
                            <tbody>
                                <tr>
                                    {/* UPDATED colSpan CALCULATION */}
                                    <td colSpan={columns.length + (showApprovalActionsColumn ? 1 : 0) + (showActionsColumn ? 1 : 0)} 
                                        className="DT_td-cell DT_no-results-cell"
                                    >
                                        <div className="DT_no-data-container DT_no-results-message">
                                            <FileText size={18} className="DT_no-results-icon"/>
                                            <p className="DT_no-data-text">No results found matching your search or filter criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        ) : (
                            <tbody className="DT_table-body">
                                {data.map((row, rowIndex) => {
                                    
                                    const isRowSelected = selectedRowId !== null && getRowUniqueId(row) === selectedRowId;
                                    
                                    return (
                                        <tr 
                                            key={rowIndex} 
                                            className={`DT_tr ${onRowClickable ? 'DT_row-clickable' : ''} ${isRowSelected ? 'DT_row-selected' : ''}`}
                                            onClick={onRowClickable ? (e) => handleInternalRowClick(row) : undefined}
                                        >
                                            
                                            {columns.map((colKey) => {
                                                const isPillColumn = pillColumns
                                                    .map((col) => normalizeKey(col))
                                                    .includes(normalizeKey(colKey));

                                                return (
                                                    <td
                                                        key={`${rowIndex}-${colKey}`}
                                                        className={`DT_td-cell ${getColumnClassName(colKey)} ${
                                                            isPillColumn ? 'DT_td-has-pill' : ''
                                                        }`}
                                                    >
                                                        {formatCellData(colKey, row[colKey])}
                                                    </td>
                                                );
                                            })}

                                            {/* MODIFIED: Approval Actions Cell (Conditional) */}
                                            {showApprovalActionsColumn && (
                                                <td className="DT_td-cell DT_td-approval-action-cell DT_column-approval-actions">
                                                    <div className="DT_action-btn-container">
                                                        {row.status !== 'Approved' && row.approved_status !== 'Approved' && (
                                                            <button
                                                                className="DT_action-btn DT_approve-btn"
                                                                title="Approve"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    // Use row ID/code if available, otherwise pass row itself
                                                                    const id = getRowUniqueId(row) || row;
                                                                    onStatusChange(id, 'Approved');
                                                                }}
                                                            >
                                                                <CheckCircle size={16} /> Approve
                                                            </button>
                                                        )}
                                                        {row.status !== 'Rejected' && row.approved_status !== 'Rejected' && (
                                                            <button
                                                                className="DT_action-btn DT_reject-btn"
                                                                title="Reject"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const id = getRowUniqueId(row) || row;
                                                                    onStatusChange(id, 'Rejected');
                                                                }}
                                                            >
                                                                <XOctagon size={16} /> Reject
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                            

                                            {/* MODIFIED: Combined Actions Cell: Edit, Delete, and Suspend/Reactivate (Conditional) */}
                                            {showActionsColumn && (
                                                <td className="DT_td-cell DT_td-action-cell DT_column-actions">
                                                    <div className="DT_action-btn-container">
                                                        
                                                        {/* --- MOVED: Suspend/Reactivate Action --- */}
                                                        {hasSuspendAction && (() => {
                                                            const isSuspended = row.status === 'Suspended';
                                                            
                                                            return (
                                                                <button
                                                                    className={`DT_action-btn ${isSuspended ? 'DT_unsuspend-btn' : 'DT_suspend-btn'}`}
                                                                    title={isSuspended ? 'Reactivate User' : 'Suspend User'}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onSuspendReactivate(row);
                                                                    }}
                                                                >
                                                                    {isSuspended ? <UserCheck size={16} /> : <UserX size={16} />} 
                                                                    {/* {isSuspended ? 'Reactivate' : 'Suspend'} */}
                                                                </button>
                                                            );
                                                        })()}
                                                        {/* --- END MOVED ACTION --- */}


                                                        {onEdit && (
                                                            <button
                                                                className="DT_action-btn DT_edit-btn"
                                                                title="Edit"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onEdit(row);
                                                                }}
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                        )}
                                                        {onDelete && (
                                                            <button
                                                                className="DT_action-btn DT_delete-btn"
                                                                title="Delete"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onDelete(row);
                                                                }}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        )}
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DynamicTable;