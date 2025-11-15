import "../../../Styles/SuperAdmin/Assignment.css";
import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
// Added all necessary icons for the Assignment Display and Modal
import { 
    FiSearch, FiX, FiBookOpen, FiZap, FiCalendar, FiArrowLeft, FiArrowRight, 
    FiCheckCircle, FiGrid, FiList, FiClock, FiFileText, FiDownload, 
    FiUpload, FiEdit, FiTrash2, FiMaximize2, FiLayers, FiCheckSquare, 
    FiAlertCircle, FiPlus, FiSave, FiUploadCloud, FiPaperclip, FiEye
} from "react-icons/fi";
import DynamicTable from "../../Reusable/DynamicTable"; // Import DynamicTable
import CardSlider from "../../Reusable/CardSlider"; // ASSUMING THIS PATH EXISTS FOR THE REAL COMPONENT
import { Edit, Trash2, Maximize2, Download, CheckCircle, XOctagon } from 'lucide-react'; 

// --- DUMMY DATA AND MAPPING ---
// Existing data structures remain the same
const DUMMY_BATCHES = [
    { id: 101, courseName: "CA Foundation - Apr 2025 Regular", batchPrefix: "CAF-Apr25R", stream: "CA", level: "Foundation", enrollment: 450, status: "Active" },
    { id: 103, courseName: "CA Intermediate - Apr 2025 Group 1", batchPrefix: "CAI-Apr25G1", stream: "CA", level: "Intermediate", enrollment: 620, status: "Active" },
    { id: 201, courseName: "CMA Foundation - Apr 2025 Batch A", batchPrefix: "CMF-Apr25A", stream: "CMA", level: "Foundation", enrollment: 120, status: "Active" },
];

const COURSE_SUBJECTS = {
    "CA": {
        "Foundation": [
            { id: 1, code: "CFA01", name: "Principles and Practice of Accounting" },
            { id: 2, code: "CFL02", name: "Business Laws and Business Correspondence and Reporting" },
        ],
        "Intermediate": [
            { id: 5, code: "CIA05", name: "Accounting" },
        ],
    },
    "CMA": {
        "Foundation": [
            { id: 13, code: "CMF13", name: "Fundamentals of Business Laws and Ethics" },
        ],
        "Intermediate": [
            { id: 19, code: "CMI19", name: "Corporate Laws & Compliance" },
        ],
    }
};

const DUMMY_PACKAGES = [
    { id: 'super', name: "Super Pass" },
    { id: 'junior', name: "Junior Level" },
    { id: 'remaster', name: "Remastered Pack" },
];

const ALL_SUBJECTS_FLAT = Object.values(COURSE_SUBJECTS).flatMap(levels => 
    Object.values(levels).flat()
);
const SUBJECT_MAP = new Map(ALL_SUBJECTS_FLAT.map(sub => [sub.id, sub]));
const INSTITUTES = ["ICAI", "ICMAI"];

// --- MATERIAL TYPE DATA ---
const MATERIALS_TYPE_DATA = new Map([
    ['MAT_ID003', 'Class-Notes'],
    ['MAT_ID004', 'Tasks']
]);
// --- END MATERIAL TYPE DATA ---


// Assignment Metadata
let DUMMY_ASSIGNMENTS = [
    { 
        id: 1, subjectId: 1, assignmentNo: 1, title: "Partnership Accounts Fundamentals", maxMarks: 50, 
        submitDate: "2025-04-25", submissionType: "Online", stream: "CA", level: "Foundation", batchId: 101, packageId: 'super', institute: 'ICAI',
        status: 'Approved' 
    },
    { 
        id: 2, subjectId: 5, assignmentNo: 1, title: "Consolidated Financial Statements", maxMarks: 75, 
        submitDate: "2025-04-10", submissionType: "Offline", stream: "CA", level: "Intermediate", batchId: 103, packageId: 'junior', institute: 'ICAI',
        status: 'Pending' 
    },
    { 
        id: 3, subjectId: 13, assignmentNo: 1, title: "Fundamentals of Business Laws", maxMarks: 40, 
        submitDate: "2025-05-15", submissionType: "Offline", stream: "CMA", level: "Foundation", batchId: 201, packageId: 'remaster', institute: 'ICMAI',
        status: 'Rejected' 
    },
];

// Student Submission Data (Migrated from ViewSubmission.jsx)
const STUDENT_SUBMISSION_DATA = [
    // ASSIGNMENT ID 1 (CA Foundation / CFA01)
    { id: 9001, rollno: 101, name: "Aman Sharma", assignmentId: 1, file: "Aman_A1_Acc_Final.pdf", marks: 45, submittedDate: "2025-04-25", validated: true, approvalStatus: "Approved", approvedDate: "2025-04-26", fileSizeKB: 520 },
    { id: 9002, rollno: 102, name: "Bhavna Singh", assignmentId: 1, file: "Bhavna_A1_Acc_V1.docx", marks: null, submittedDate: "2025-04-26", validated: false, approvalStatus: "Pending", approvedDate: null, fileSizeKB: 1024 },
    { id: 9003, rollno: 103, name: "Chirag Dutta", assignmentId: 1, file: "Chirag_A1_Acc_R1.pdf", marks: null, submittedDate: "2025-04-27", validated: false, approvalStatus: "Rejected", approvedDate: "2025-04-27", fileSizeKB: 305 },
    
    // ASSIGNMENT ID 2 (CA Intermediate / CIA05)
    { id: 9004, rollno: 201, name: "Deepak Verma", assignmentId: 2, file: "Deepak_A2_Law_Case.pdf", marks: 32, submittedDate: "2025-05-14", validated: true, approvalStatus: "Approved", approvedDate: "2025-05-15", fileSizeKB: 850 },
    { id: 9005, rollno: 202, name: "Esha Gupta", assignmentId: 2, file: "Esha_A2_Law_Draft.pdf", marks: null, submittedDate: "2025-05-15", validated: false, approvalStatus: "Pending", approvedDate: null, fileSizeKB: 600 },
    
    // ASSIGNMENT ID 3 (CMA Foundation / CMF13 - Updated ID for consistency)
    { id: 9101, rollno: 301, name: "Gaurav Kohli", assignmentId: 3, file: "Gaurav_A3_CMA_Law.docx", marks: 65, submittedDate: "2025-03-20", validated: true, approvalStatus: "Approved", approvedDate: "2025-03-22", fileSizeKB: 1500 },
    { id: 9102, rollno: 302, name: "Hitesh Jain", assignmentId: 3, file: "Hitesh_A3_CMA_Law.pdf", marks: 58, submittedDate: "2025-03-21", validated: true, approvalStatus: "Approved", approvedDate: "2025-03-22", fileSizeKB: 400 },
];
// --- END DUMMY DATA ---

const getBatchPrefix = (batchId) => DUMMY_BATCHES.find(b => b.id === batchId)?.batchPrefix || `BCH-${batchId}`;
const getSubjectName = (subjectId) => SUBJECT_MAP.get(subjectId)?.name || `Subject ID ${subjectId}`;
const formatFileSize = (kb) => {
    if (!kb) return '0 KB';
    if (kb >= 1024) return `${(kb / 1024).toFixed(2)} MB`;
    return `${kb} KB`;
};


/** Helper function to generate filter options */
const generateOptionsForAssignmentColumn = (data, columnName) => {
    const uniqueValues = Array.from(new Set(data.map(item => item[columnName]).filter(Boolean)));
    
    let displayValues = uniqueValues;

    if (columnName === 'batchId') {
        displayValues = uniqueValues.map(id => DUMMY_BATCHES.find(b => b.id === id)?.courseName || `Batch ID ${id}`);
    } else if (columnName === 'subjectId') {
        displayValues = uniqueValues.map(id => SUBJECT_MAP.get(id)?.name || `Subject ID ${id}`);
    } else if (columnName === 'packageId') {
        displayValues = uniqueValues.map(id => DUMMY_PACKAGES.find(p => p.id === id)?.name || `Package ID ${id}`);
    }

    const options = displayValues
        .sort((a, b) => a.localeCompare(b))
        .map(value => ({
            value: value,
            label: value 
        }));

    if (columnName === 'institute') {
        return [{ value: '', label: 'All Institutes' }, ...options];
    }
    
    return [{ value: '', label: `All ${columnName.replace('Id', '').charAt(0).toUpperCase() + columnName.replace('Id', '').slice(1)}` }, ...options];
};

const formatDate = (dateString, forInput = false) => {
    if (!dateString) return '';
    if (forInput) {
        return dateString;
    }
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
};

const getSubjectDetails = (stream, level, subjectId) => {
    return SUBJECT_MAP.get(subjectId) || {};
}
const generateFileContent = (assignment) => {
    const subject = getSubjectDetails(assignment.stream, assignment.level, assignment.subjectId).name || 'Unknown Subject';
    const content = `
# Assignment Paper: ${assignment.title}
## Subject: ${subject}
... (rest of the dummy content)
`;
    const extension = assignment.fileName.split('.').pop().toLowerCase();
    let mimeType = 'text/plain';
    if (extension === 'pdf') {
        mimeType = 'application/pdf';
        return `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
    } else if (extension === 'docx') {
        mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        return new Blob([content], { type: mimeType });
    } else {
        return new Blob([content], { type: 'text/plain' });
    }
};

const handleFileAction = (assignment, actionType) => {
    // This handler uses the full assignment object directly
    const assignmentMeta = DUMMY_ASSIGNMENTS.find(a => a.id === assignment.id);
    if (!assignmentMeta) return;

    const fileContent = generateFileContent(assignmentMeta);

    if (actionType === 'view') {
        const url = (typeof fileContent === 'string' && fileContent.startsWith('data:')) 
                    ? fileContent 
                    : URL.createObjectURL(fileContent);

        window.open(url, '_blank');
        
        if (typeof fileContent !== 'string') {
            setTimeout(() => URL.revokeObjectURL(url), 100);
        }

    } else if (actionType === 'download') {
        const url = URL.createObjectURL(fileContent);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', assignmentMeta.title + '.pdf'); // Use title for simplicity
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url); 
    }
};


// --- NEW COMPONENT FOR VIEWING SUBMISSIONS (DynamicTable Implementation) ---

const SubmissionTrackerTable = ({ assignment, submissions, userRole, onClose }) => {
    
    const [searchTerm, setSearchTerm] = useState('');
    // State to manage active filters for submissions table
    const [activeFilters, setActiveFilters] = useState({ status: '' }); 

    const filteredSubmissions = useMemo(() => {
        let data = submissions.filter(sub => sub.assignmentId === assignment.id);
        
        // 1. Apply Status Filter
        if (activeFilters.status) {
            data = data.filter(sub => sub.approvalStatus === activeFilters.status);
        }

        // 2. Apply Search Filter
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            data = data.filter(sub => 
                sub.name.toLowerCase().includes(searchLower) ||
                String(sub.rollno).includes(searchLower)
            );
        }

        return data.map(sub => ({
            id: sub.id, // Submission ID
            rollno: sub.rollno,
            name: sub.name,
            file: sub.file,
            fileSizeKB: sub.fileSizeKB,
            submittedDate: sub.submittedDate ? formatDate(sub.submittedDate) : 'N/A',
            status: sub.approvalStatus, // Use approval status for visibility
            marks: sub.marks,
            maxMarks: assignment.maxMarks,
            // REQUIRED: Field for DynamicTable's built-in Approval Actions
            approved_status: sub.approvalStatus, 
            fullData: sub // Keep full submission data for actions
        }));
    }, [assignment.id, assignment.maxMarks, submissions, searchTerm, activeFilters]);

    const handleApprovalAction = (submissionId, newStatus) => {
        alert(`Simulating: Submission ID ${submissionId} status changed to ${newStatus}.`);
        // In a real application, you would update the state/API here.
    };
    
    const handleGradeAction = (submission) => {
        const isGraded = submission.status === 'Approved' && submission.marks !== null;
        alert(isGraded 
            ? `Editing grade for ${submission.name} on Assignment ID ${assignment.id}`
            : `Grading submission for ${submission.name} on Assignment ID ${assignment.id}`
        );
    };

    const SUBMISSION_COLUMN_ORDER = [
        'rollno',
        'name',
        'file',
        'submittedDate',
        'status',
        'marks',
    ];

    const columnDisplayNameMap = {
        rollno: 'Roll No',
        name: 'Student Name',
        file: 'File (Size)',
        submittedDate: 'Submitted On',
        status: 'Approval Status',
        marks: 'Score',
    };
    
    const getFileIcon = (fileName) => {
        const extension = fileName?.split('.').pop().toLowerCase();
        if (['pdf'].includes(extension)) return { colorClass: 'text-error' };
        if (['docx', 'doc'].includes(extension)) return { colorClass: 'text-info' };
        return { colorClass: 'text-warning' };
    };

    const customFormatCellData = useCallback((key, value, row) => {
        if (key === 'status') {
            let statusClass = 'DT_pill-pending';
            if (value === 'Approved') statusClass = 'DT_pill-completed';
            if (value === 'Rejected') statusClass = 'DT_pill-rejected';
            return <span className={`DT_pill ${statusClass}`}>{value}</span>;
        }
        if (key === 'marks') {
             if (value === null || row.status === 'Pending' || row.status === 'Rejected') {
                return 'N/A';
            }
            return `${value} / ${row.maxMarks}`;
        }
        if (key === 'file') {
            const fileInfo = getFileIcon(row.file);
            return (
                <div className={`am_file-cell`}>
                    <FiPaperclip className={fileInfo.colorClass} />
                    <span className="am_file-cell-text">{row.file}</span>
                    <span style={{ fontSize: '0.8em', color: 'var(--color-gray-600)', marginLeft: '8px' }}>
                        ({formatFileSize(row.fileSizeKB)})
                    </span>
                </div>
            );
        }
        return value;
    }, []);
    
    // Define the filter options for 'status'
    const submissionFilterDefinitions = useMemo(() => {
        return {
            status: [
                { value: '', label: 'All Statuses' },
                { value: 'Pending', label: 'Pending' },
                { value: 'Approved', label: 'Approved' },
                { value: 'Rejected', label: 'Rejected' },
            ],
        };
    }, []);

    // Handler for DynamicTable's filter change
    const handleSubmissionFilterChange = useCallback((column, value) => {
        setActiveFilters({ [column]: value });
    }, []);

    // ** MODIFIED: customActionsRenderer now only handles Grading and Download, NOT Approval/Rejection **
    const customActionsRenderer = useCallback((row) => {
        const isApproved = row.status === 'Approved';
        const hasMarks = row.marks !== null;

        if (userRole === 'Student') {
            return (
                <div className="DT_action-btn-container">
                    <span className={`DT_pill ${isApproved ? 'DT_pill-completed' : row.status === 'Rejected' ? 'DT_pill-rejected' : 'DT_pill-pending'}`}>
                        {row.status}
                    </span>
                </div>
            );
        }

        // Approver/Admin Actions (only Grade and Download remain)
        return (
            <div className="DT_action-btn-container am_submission-action-cell">
                
                {/* 1. Grading/Edit Grade Action (Only show if approved) */}
                {isApproved && (
                    <button 
                        className={`DT_action-btn ${hasMarks ? 'DT_edit-btn' : 'btn-primary'}`}
                        title={hasMarks ? 'Edit Grade' : 'Add Grade'}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleGradeAction(row.fullData);
                        }}
                    >
                        {hasMarks ? <Edit size={16} /> : <FiCheckCircle size={16} />} 
                    </button>
                )}

                {/* 2. View Uploaded File (Submission File) */}
                {row.fullData.file && (
                    <button 
                        className="DT_action-btn" 
                        title="View/Download Student File"
                        onClick={(e) => {
                            e.stopPropagation();
                            alert(`Simulating view/download of uploaded file: ${row.file}.`);
                        }}
                    >
                        <FiDownload size={16} />
                    </button>
                )}
            </div>
        );
    }, [userRole, assignment.id]);
    
    // ** NEW: Props passed to DynamicTable for conditional actions **
    const submissionActionProps = useMemo(() => {
        if (userRole === 'Student') return {};
        
        // For Approver/Admin:
        return {
            // Pass the handler to DynamicTable's built-in Approval Actions column
            onStatusChange: handleApprovalAction, 
            
            // We can still pass onEdit/onDelete, but DynamicTable's mutual exclusivity 
            // will prioritize onStatusChange and hide the standard Actions column.
            // If we wanted Grading to be in the standard actions column instead of custom, we would prioritize it here.
            // Since Grading is custom, we leave these out or pass them to ensure the column is never shown here.
            
            // To be safe and rely on onStatusChange only:
            // onEdit: undefined, 
            // onDelete: undefined,
        };
    }, [userRole]);


    return (
    
            
            <DynamicTable
                data={filteredSubmissions}
                columnOrder={SUBMISSION_COLUMN_ORDER}
                columnDisplayNameMap={columnDisplayNameMap}
                title='Submissions'
                customDescription={`View and manage student submissions for this assignment.`}
                onRowClickable={false}
                
                // Filters for Submission Status
                filterDefinitions={submissionFilterDefinitions}
                activeFilters={activeFilters}
                onFilterChange={handleSubmissionFilterChange}
                
                // Actions - PASSED CONDITIONALLY to enable/disable built-in columns
                {...submissionActionProps}
                
                // Custom Renderers
                formatCellData={customFormatCellData}
                customActionsRenderer={customActionsRenderer} // Used for Grade/Download
                
                // Search
                onSearch={setSearchTerm}
                searchQuery={searchTerm}
            />
    );
};


// --- MAIN ASSIGNMENT DISPLAY (Assignment Metadata) ---
const AssignmentDisplay = ({ 
    assignments, 
    userRole,
    onAddAssignment, 
    onEditAssignment, 
    onDeleteAssignment,
    viewingSubmissionFor, 
    onViewSubmissions,
    selectedMaterialType // New prop for filtering/toggling visibility
}) => {
    
    const [activeFilters, setActiveFilters] = useState({
        stream: '', level: '', batchId: '', subjectId: '', status: '', submissionType: ''
    });
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedAssignmentId, setSelectedAssignmentId] = useState(null); 
    
    useEffect(() => {
        setSelectedAssignmentId(viewingSubmissionFor ? viewingSubmissionFor.id : null);
    }, [viewingSubmissionFor]);

    // Helpers for useMemo lookups
    const getBatchName = (batchId) => DUMMY_BATCHES.find(b => b.id === batchId)?.courseName;
    const getPackageName = (packageId) => DUMMY_PACKAGES.find(p => p.id === packageId)?.name;

    // --- FILTER DEFINITIONS (Assignment Metadata Filters) ---
    const filterDefinitions = useMemo(() => {
        // Collect unique metadata statuses (Approved, Pending, Rejected) from DUMMY_ASSIGNMENTS
        const uniqueMetadataStatuses = Array.from(new Set(assignments.map(a => a.status)));
        
        return {
            institute: generateOptionsForAssignmentColumn(assignments, 'institute'),
            stream: generateOptionsForAssignmentColumn(assignments, 'stream'),
            level: generateOptionsForAssignmentColumn(assignments, 'level'),
            packageId: generateOptionsForAssignmentColumn(assignments, 'packageId'),
            batchId: generateOptionsForAssignmentColumn(assignments, 'batchId'),
            subjectId: generateOptionsForAssignmentColumn(assignments, 'subjectId'),
            // Updated Status definition to include Metadata Statuses
            status: [
                { value: '', label: 'All Statuses' },
                ...uniqueMetadataStatuses
                    .sort((a, b) => a.localeCompare(b))
                    .map(status => ({ value: status, label: status }))
            ],
            submissionType: [
                { value: '', label: 'All Types' },
                { value: 'Online', label: 'Online' },
                { value: 'Offline', label: 'Offline' }
            ]
        };
    }, [assignments]);

    // --- Data Filtering and Transformation ---
    const filteredAssignments = useMemo(() => {
        let data = assignments;
        const currentFilters = activeFilters;
        const searchTermLower = searchTerm.toLowerCase();

        // 1. Apply Global Search & Dynamic Filters
        data = data.filter(item => {
            const batchName = getBatchName(item.batchId);
            const subjectName = getSubjectName(item.subjectId);
            const packageName = getPackageName(item.packageId);

            const matchesSearch = item.title.toLowerCase().includes(searchTermLower) ||
                                  String(item.assignmentNo).includes(searchTermLower) ||
                                  subjectName.toLowerCase().includes(searchTermLower);

            if (searchTermLower && !matchesSearch) return false;
            
            // Apply Filters
            if (currentFilters.status && item.status !== currentFilters.status) return false;
            if (currentFilters.submissionType && item.submissionType !== currentFilters.submissionType) return false;
            if (currentFilters.stream && item.stream !== currentFilters.stream) return false;
            if (currentFilters.level && item.level !== currentFilters.level) return false;
            if (currentFilters.institute && item.institute !== currentFilters.institute) return false;

            if (currentFilters.batchId && batchName !== currentFilters.batchId) return false;
            if (currentFilters.subjectId && subjectName !== currentFilters.subjectId) return false;
            if (currentFilters.packageId && packageName !== currentFilters.packageId) return false;
            
            return true;
        });
        
        // 2. Transform for DynamicTable
        return data.map(item => ({
            id: item.id,
            assignmentNo: item.assignmentNo,
            title: item.title,
            subject: getSubjectName(item.subjectId),
            batch: getBatchPrefix(item.batchId),
            maxMarks: item.maxMarks,
            submitDate: formatDate(item.submitDate), 
            submissionType: item.submissionType,
            status: item.status, // Use the new metadata status
            // Hidden fields for full data retrieval on click
            stream: item.stream,
            level: item.level,
            package: getPackageName(item.packageId),
            fullData: item, 
        }));

    }, [assignments, activeFilters, searchTerm]);
    
    // --- DynamicTable Configuration ---
    
    const ASSIGNMENT_COLUMN_ORDER = [
        'assignmentNo', 
        'title', 
        'subject',
        'batch',
        'maxMarks', 
        'submitDate', 
        'submissionType', 
        'status'
    ];
    
    const columnDisplayNameMap = {
        assignmentNo: '#',
        title: 'Assignment Title',
        subject: 'Subject',
        batch: 'Batch',
        maxMarks: 'Marks',
        submitDate: 'Due Date',
        submissionType: 'Sub. Type',
        status: 'Metadata Status' // Changed display name for clarity
    };
    
    // Handler for DynamicTable's search input
    const handleDynamicTableSearch = useCallback((query) => {
        setSearchTerm(query);
    }, []);

    // Handler for DynamicTable's filter change
    const handleDynamicTableFilterChange = useCallback((column, value) => {
        const stateKey = column;
        
        const filterValue = ['batchId', 'subjectId', 'packageId'].includes(column) ? 
            value : value;

        setActiveFilters(prev => ({ 
            ...prev, 
            [stateKey]: filterValue 
        }));
        
    }, []);
    
    // --- Row Click Handler ---
    const handleRowClick = useCallback((assignmentId) => {
        const rowData = filteredAssignments.find(a => a.id === assignmentId);
        if (rowData) {
            onViewSubmissions(rowData.fullData);
        }
    }, [filteredAssignments, onViewSubmissions]);

    // Custom Cell Formatter for DynamicTable (Assignment List)
    const customFormatCellData = useCallback((key, value, row) => {
        if (key === 'status') {
            let statusClass = 'DT_pill-pending';
            if (value === 'Approved') statusClass = 'DT_pill-completed';
            if (value === 'Rejected') statusClass = 'DT_pill-rejected';
            return <span className={`DT_pill ${statusClass}`}>{value}</span>;
        }
        if (key === 'maxMarks') {
             return `${value} Marks`;
        }
        
        return value;
    }, []);
    
    // Custom Actions Cell Renderer for DynamicTable (Assignment List)
    const customActionsRenderer = useCallback((row) => {
        const isSubmissionViewActive = viewingSubmissionFor?.id === row.id;

        return (
            <div className="DT_action-btn-container am_assignment-action-cell">
                {/* View File */}
                <button 
                    className="DT_action-btn" 
                    title="View File"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleFileAction(row.fullData, 'view');
                    }}
                    disabled={isSubmissionViewActive}
                >
                    <Maximize2 size={16} />
                </button>
                {/* Download File */}
                <button 
                    className="DT_action-btn" 
                    title="Download File"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleFileAction(row.fullData, 'download');
                    }}
                    disabled={isSubmissionViewActive}
                >
                    <Download size={16} />
                </button>
            </div>
        );
    }, [viewingSubmissionFor]);
    
    // Actions for DynamicTable built-in handlers
    const handleEdit = useCallback((row) => {
        if (viewingSubmissionFor?.id === row.id) return;
        onEditAssignment(row.fullData);
    }, [viewingSubmissionFor, onEditAssignment]);
    
    const handleDelete = useCallback((row) => {
        if (viewingSubmissionFor?.id === row.id) return;
        if (window.confirm(`Are you sure you want to delete assignment metadata "${row.title}"?`)) {
            onDeleteAssignment(row.fullData.id); 
        }
    }, [viewingSubmissionFor, onDeleteAssignment]);

    // Only render the table if a material type is selected
    if (!selectedMaterialType) {
        return (
            <></>
        );
    }
    
    // Get the selected Material Type Name for the table title
    const materialTypeName = MATERIALS_TYPE_DATA.get(selectedMaterialType) || 'Assignments';

    return (
        
                <DynamicTable
                    data={filteredAssignments}
                    columnOrder={ASSIGNMENT_COLUMN_ORDER}
                    columnDisplayNameMap={columnDisplayNameMap}
                    // CHANGED: Use the selected materialTypeName as the title
                    title={materialTypeName} 
                    customDescription={`Showing assignments for: ${materialTypeName}. Click any row to view student submissions.`}

                    // --- ROW CLICK CONFIGURATION ---
                    onRowClickable={true}
                    onRowClick={handleRowClick}
                    selectedRowId={selectedAssignmentId}
                    // --- END ROW CLICK CONFIGURATION ---

                    // Standard Row Filter Props 
                    filterDefinitions={filterDefinitions}
                    activeFilters={activeFilters}
                    onFilterChange={handleDynamicTableFilterChange}
                    userRole={'teacher'}

                    // Add Assignment (Metadata) via DynamicTable's built-in button
                    {...(userRole !== 'Student' && {
                        onAddNew: () => {
                            if (!viewingSubmissionFor) onAddAssignment();
                        },
                        add_new_button_label: 'Add New Assignment', 
                    })}

                    // Actions (Customized for assignment metadata management)
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    
                    // Custom Renderers
                    formatCellData={customFormatCellData}
                    customActionsRenderer={customActionsRenderer}
                    
                    // DynamicTable's internal search handler
                    onSearch={handleDynamicTableSearch}
                    searchQuery={searchTerm}
                />
    );
};


// --- ASSIGNMENT FORM MODAL (Unchanged) ---
const AssignmentFormModal = ({ isOpen, onClose, context, initialData, onSubmit }) => {
    
    const isEditMode = initialData !== null;

    const [formData, setFormData] = useState({
        title: '',
        startDate: '',
        submitDate: '',
        marks: '',
        submissionType: 'Online',
        documentFile: null,
        documentFileName: '',
    });
    
    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                title: initialData.title || '',
                startDate: formatDate(initialData.submitDate, true) || '', // Using submitDate for simplicity
                submitDate: formatDate(initialData.submitDate, true) || '', 
                marks: initialData.maxMarks || '', 
                submissionType: initialData.submissionType || 'Online',
                documentFile: null, 
                documentFileName: initialData.fileName || '', 
            });
        } else if (isOpen && !initialData) {
             setFormData({
                title: '', startDate: '', submitDate: '', marks: '', submissionType: 'Online',
                documentFile: null, documentFileName: '',
            });
        }
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData(prev => ({ 
            ...prev, 
            documentFile: file,
            documentFileName: file ? file.name : ''
        }));
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="am_form-modal-overlay">
            <div className="am_form-modal-container">
                <div className="am_form-modal-header">
                    <h3>{isEditMode ? 'Edit Assignment Metadata' : 'Create New Assignment Metadata'}</h3>
                    <button className="am_form-modal-close" onClick={onClose} aria-label="Close Modal"><FiX size={24} /></button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    {/* Non-Editable Context Fields */}
                    <div className="am_form-modal-context-bar">
                        <span className="am_context-badge am_context-subject" title="Context">Default Context for New Assignment</span>
                    </div>

                    <div className="am_form-modal-body">
                        
                        <div className="am_form-group am_full-width">
                            <label htmlFor="title">Assignment Title / Name <span className="am_required-star">*</span></label>
                            <input id="title" name="title" type="text" value={formData.title} onChange={handleChange} placeholder="E.g., Partnership Accounts Final Problems Set 1" required />
                        </div>

                        <div className="am_form-group">
                            <label htmlFor="marks">Total Marks <span className="am_required-star">*</span></label>
                            <input id="marks" name="marks" type="number" value={formData.marks} onChange={handleChange} placeholder="E.g., 50" required />
                        </div>

                        <div className="am_form-group">
                            <label htmlFor="startDate">Start Date</label>
                            <input id="startDate" name="startDate" type="date" value={formData.startDate} onChange={handleChange} />
                        </div>

                        <div className="am_form-group">
                            <label htmlFor="submitDate">Submission Deadline <span className="am_required-star">*</span></label>
                            <input id="submitDate" name="submitDate" type="date" value={formData.submitDate} onChange={handleChange} required />
                        </div>
                        
                        <div className="am_form-group am_full-width">
                            <label htmlFor="documentFile">Assignment Document (PDF/DOCX) <span className="am_required-star">*</span></label>
                            <div className="am_file-upload-container">
                                <input type="file" id="documentFile" name="documentFile" onChange={handleFileChange} className="am_file-upload-input" required={!isEditMode || !formData.documentFileName} />
                                <label htmlFor="documentFile" className="am_file-upload-label">
                                    <FiUploadCloud size={24} className="am_upload-icon" />
                                    <span className="am_upload-text">
                                        {formData.documentFileName ? (<>File Selected: <strong>{formData.documentFileName}</strong>. Click to change.</>) : (<>Drag & Drop or <strong>Click to Upload</strong> Assignment File</>)}
                                    </span>
                                </label>
                            </div>
                            {(isEditMode && formData.documentFileName && !formData.documentFile) && (
                                <p className="am_existing-file-info"><FiPaperclip size={14} /> Current file: {formData.documentFileName} (Will be replaced if a new file is uploaded)</p>
                            )}
                        </div>

                        <div className="am_form-group am_full-width am_radio-group">
                            <label>Submission Type <span className="am_required-star">*</span></label>
                            <div className="am_radio-options">
                                <label className="am_radio-label">
                                    <input type="radio" name="submissionType" value="Online" checked={formData.submissionType === 'Online'} onChange={handleChange} />
                                    Online Submission (LMS Upload)
                                </label>
                                <label className="am_radio-label">
                                    <input type="radio" name="submissionType" value="Offline" checked={formData.submissionType === 'Offline'} onChange={handleChange} />
                                    Offline Submission (Classroom Only)
                                </label>
                            </div>
                        </div>

                    </div>
                    
                    <div className="am_form-modal-actions">
                        <button type="button" className="btn btn-outline" onClick={onClose}>
                            <FiX size={18} /> Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            <FiSave size={18} /> {isEditMode ? 'Update' : 'Add'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---
const AssignmentManagement = ({userRole}) => {
    const INITIAL_STREAM = "CA";
    const INITIAL_LEVEL = "Foundation";
    const INITIAL_BATCH_ID = 101; 
    const INITIAL_SUBJECT_ID = 1; 

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [assignmentToEdit, setAssignmentToEdit] = useState(null); 
    const [viewingSubmissionFor, setViewingSubmissionFor] = useState(null);
    
    // STATE for CardSlider
    const [selectedMaterialType, setSelectedMaterialType] = useState(null); // Initialize as null/empty
    
    const assignmentRef = useRef(null);
    const submissionViewRef = useRef(null);
    
    // Ref for the main wrapper, to scroll to top on component load
    const mainWrapperRef = useRef(null); 
    
    // 1. SCROLL TO TOP ON INITIAL LOAD (or when navigating back to this page)
    useEffect(() => {
        // Only executes on component mount (first render)
        if (mainWrapperRef.current) {
            mainWrapperRef.current.scrollIntoView({ behavior: 'auto', block: 'start' });
            // For general page top, you might use: window.scrollTo(0, 0);
        }
    }, []);

    // Handler for CardSlider selection
    const handleMaterialTypeSelect = useCallback((materialTypeId) => {
        setSelectedMaterialType(materialTypeId);
        setViewingSubmissionFor(null); // Reset submission view when Material Type changes
        
        // 2. SCROLL TO CONTENT WHEN CARD IS SELECTED
        setTimeout(() => {
            if (assignmentRef.current) {
                assignmentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100); // Small delay ensures the AssignmentDisplay has rendered
        
    }, []);


    // Effect to scroll to submissions when opened
    useEffect(() => {
        if (viewingSubmissionFor && submissionViewRef.current) {
            submissionViewRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [viewingSubmissionFor]);

    
    const handleViewSubmissions = (assignment) => {
        if (!assignment) {
            setViewingSubmissionFor(null);
            return;
        }

        // Toggle visibility
        if (viewingSubmissionFor && viewingSubmissionFor.id === assignment.id) {
            setViewingSubmissionFor(null);
        } else {
            setViewingSubmissionFor(assignment); // Pass the full assignment object
        }
    };
    
    // Handlers for Assignment Metadata management
    const handleOpenModal = (assignment = null) => {
        setViewingSubmissionFor(null); // Close submission view
        setAssignmentToEdit(assignment); 
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setAssignmentToEdit(null);
    };
    
    const handleAssignmentSubmit = (formData) => {
        if (assignmentToEdit) {
            console.log(`Updating Assignment ID ${assignmentToEdit.id}`);
        } else {
            console.log("Adding New Assignment Metadata");
            const newId = DUMMY_ASSIGNMENTS.length + 1;
            const newAssignment = {
                id: newId, subjectId: INITIAL_SUBJECT_ID, assignmentNo: newId, 
                title: formData.title, maxMarks: parseInt(formData.marks, 10), 
                submitDate: formData.submitDate, submissionType: formData.submissionType,
                stream: INITIAL_STREAM, level: INITIAL_LEVEL, batchId: INITIAL_BATCH_ID,
                packageId: 'super', institute: 'ICAI',
                status: 'Pending'
            };
            DUMMY_ASSIGNMENTS.push(newAssignment); 
        }
    };
    
    const handleDeleteAssignment = (id) => {
        DUMMY_ASSIGNMENTS = DUMMY_ASSIGNMENTS.filter(a => a.id !== id);
        alert(`Assignment ID ${id} metadata deleted.`);
    };

    // Build Context for Modal (Fallback context, not required for table filtering)
    const currentSubjectDetails = getSubjectDetails(INITIAL_STREAM, INITIAL_LEVEL, INITIAL_SUBJECT_ID);

    const modalContext = {
        subjectName: currentSubjectDetails?.name || 'Default Subject',
        subjectCode: currentSubjectDetails?.code || 'N/A',
    };


return (
    // Attach mainWrapperRef to the top-level element
    <div className="am_wrapper" ref={mainWrapperRef}> 
        <div className="am_header">
            <h1 className="am_page-title">Assignment Management</h1>
        </div>
        
        {/* --- 0. Card Slider for Material Type Selection --- */}
        <div className="am_card-slider-section">
            <CardSlider
                institutes={MATERIALS_TYPE_DATA}
                title='Materials Type'
                icon_title="Materials Type"
                selectedCard={selectedMaterialType}
                onSelectInstitute={handleMaterialTypeSelect}
            />
        </div>
        
        {/* 1. Assignment List (Master Metadata Table) - Ref added for scrolling */}
        <div className="am_assignment-view-section" ref={assignmentRef}>
            <AssignmentDisplay
                assignments={DUMMY_ASSIGNMENTS} 
                userRole={userRole}
                onAddAssignment={handleOpenModal} 
                onEditAssignment={handleOpenModal}
                onDeleteAssignment={handleDeleteAssignment}
                viewingSubmissionFor={viewingSubmissionFor} // Pass for highlighting/disabling actions
                onViewSubmissions={handleViewSubmissions} // Pass for row click
                selectedMaterialType={selectedMaterialType} // Pass selected type to control visibility
            />
        </div>
            
        {/* 2. View Submissions (DynamicTable below the main table) */}
        {viewingSubmissionFor &&
                <div ref={submissionViewRef} className="am_view-submission-wrapper">
                    <SubmissionTrackerTable
                        assignment={viewingSubmissionFor}
                        submissions={STUDENT_SUBMISSION_DATA}
                        userRole={userRole}
                        onClose={() => setViewingSubmissionFor(null)} 
                    />
                
            </div>
        }
        
        {/* 3. Assignment Form Modal */}
        {isModalOpen && (
            <AssignmentFormModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                context={modalContext}
                initialData={assignmentToEdit}
                onSubmit={handleAssignmentSubmit}
            />
        )}
    </div>
);
};

export default AssignmentManagement;