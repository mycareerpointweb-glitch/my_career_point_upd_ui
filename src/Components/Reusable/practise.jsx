import React, { useState } from 'react';
import CardSlider from './CardSlider'; 

// --- Dummy Data (Map of Institutes) ---
const INSTITUTES_DATA = new Map([
    ['IN_ID001', 'Global Tech University'],
    ['IN_ID002', 'Modern Art & Design School'],
    ['IN_ID003', 'Advanced Science College'],
    ['IN_ID004', 'International Business Institute'],
    ['IN_ID005', 'Healthcare & Medical Academy'],
    ['IN_ID006', 'Culinary Arts Center'],
    ['IN_ID007', 'Engineering Innovation Hub'],
    ['IN_ID008', 'Liberal Studies Campus'],
]);

const COURSES_DATA = new Map([
    ['CS_ID001', 'Chartered Accountant (CA)'],
    ['CS_ID002', 'Cost Management Accountant (CMA)'],
    ['CS_ID003', 'Associate Cost and Management Accountant (ACMA)']
]);
const COURSES_LEVELS_DATA = new Map([
    ['CSL_ID001', 'Foundation'],
    ['CSL_ID002', 'Intermediate'],
    ['CSL_ID003', 'Final']
]);
const PACKAGES_DATA = new Map([
    ['PKG_ID001', 'Junior Pack'],
    ['PKG_ID002', 'Sure Pass'],
    ['PKG_ID003', 'Remastered Pack']
]);
const BATCHES_DATA = new Map([
    ['BTC_ID001', 'Batch-Apr'],
    ['BTC_ID002', 'Batch-May'],
    ['BTC_ID003', 'Batch-Jun'],
    ['BTC_ID004', 'Btach-Jul']
]);
const CLASSES_DATA = new Map([
    ['CLAS_ID001', 'Class-A'],
    ['CLAS_ID002', 'Class-B'],
    ['CLAS_ID003', 'Class-C'],
    ['CLAS_ID004', 'Class-D']
]);

// ------------------------------------

const Dummy = () => {
    // State to hold the selection details for display in the parent component
    const [selectedInstitute, setSelectedInstitute] = useState(null);

    /**
     * Handles the selection callback from the CardSlider component.
     * @param {string | null} instituteId - The ID of the selected institute, or null if deselected.
     */
    const handleSelect = (instituteId) => {
        if (instituteId) {
            // Find the full name from the map using the ID
            const name = INSTITUTES_DATA.get(instituteId);
            setSelectedInstitute({ id: instituteId, name: name });
        } else {
            // Deselected
            setSelectedInstitute(null);
        }
    };

    return (
        <div className="App-container">
            <header className="App-header">
            </header>

            {/* --- Display the CardSlider with Dummy Data --- */}
            <CardSlider 
                institutes={INSTITUTES_DATA} 
                title='Institutions'
                icon_title="Institutions"
                onSelectInstitute={handleSelect} 
            />
            
            {/* --- Display Selection Result --- */}
            <div className="selection-display">
                <h2>Current Selection Status:</h2>
                {selectedInstitute ? (
                    <p className="selected-info">
                        ✅ Selected: **{selectedInstitute.name}** (ID: `{selectedInstitute.id}`)
                    </p>
                ) : (
                    <p className="no-selection-info">
                        (No institute is currently selected.)
                    </p>
                )}
            </div>
             <CardSlider 
                institutes={COURSES_DATA} 
                title='Courses'
                icon_title="Courses"
                onSelectInstitute={handleSelect} 
            />
             <CardSlider 
                institutes={COURSES_LEVELS_DATA} 
                title='Levels'
                icon_title="Levels"
                onSelectInstitute={handleSelect} 
            />
             <CardSlider 
                institutes={PACKAGES_DATA} 
                title='Packages'
                icon_title="Packages"
                onSelectInstitute={handleSelect} 
            />
             <CardSlider 
                institutes={BATCHES_DATA} 
                title='Batches'
                icon_title="Batche"
                onSelectInstitute={handleSelect} 
            />
             <CardSlider 
                institutes={CLASSES_DATA} 
                title='Classes'
                icon_title="classe"
                onSelectInstitute={handleSelect} 
            />
        </div>
    );
};

export default Dummy;