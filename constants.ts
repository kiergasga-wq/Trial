import { ProgramArea, Indicator, IndicatorUnit, User, UserRole, TargetData, PerformanceData } from './types';

export const COLLEGES = [
    "College of Arts and Humanities",
    "College of Business and Management",
    "College of Science",
    "College of Education",
    "College of Engineering and Computational Science",
    "Collge of Agribusiness and Community Development (Salogon Campus)",
    "College of Environmental Science and Design (Tinambac Campus)",
    "College of Fisheries and Marine Science (Sagnay Campus)",
    "College of Hospitality and Tourism Management (San Jose Campus)",
    "College of Public Safety and Community Health (Lagonoy Campus)",
    "College of Sustainable Communities and Ecosystem (Caramoan Campus)",
];


export const PROGRAM_AREAS: ProgramArea[] = [
    { id: 'hep', name: 'HIGHER EDUCATION PROGRAM' },
    { id: 'aep', name: 'ADVANCED EDUCATION PROGRAM' },
    { id: 'rp', name: 'RESEARCH PROGRAM' },
    { id: 'taep', name: 'TECHNICAL ADVISORY EXTENSION PROGRAM' },
];

export const INDICATORS: Indicator[] = [
    // Higher Education Program
    { id: 'hep-o1', name: 'Percentage of first-time licensure exam-takers that pass the licensure exams', programAreaId: 'hep', type: 'Outcome', unit: IndicatorUnit.PERCENTAGE },
    { id: 'hep-o2', name: 'Percentage of graduates (2yrs prior) that are employed', programAreaId: 'hep', type: 'Outcome', unit: IndicatorUnit.PERCENTAGE },
    { id: 'hep-p1', name: 'Percentage of undergraduate student population enrolled in CHED-identified and RDC-identified priority programs', programAreaId: 'hep', type: 'Output', unit: IndicatorUnit.PERCENTAGE },
    { id: 'hep-p2', name: 'Percentage of undergraduate programs with accreditation', programAreaId: 'hep', type: 'Output', unit: IndicatorUnit.PERCENTAGE },

    // Advanced Education Program
    { id: 'aep-o1', name: 'Percentage of graduate school faculty engaged in research work', programAreaId: 'aep', type: 'Outcome', unit: IndicatorUnit.PERCENTAGE },
    { id: 'aep-p1', name: 'Percentage of graduate students enrolled in research degree programs', programAreaId: 'aep', type: 'Output', unit: IndicatorUnit.PERCENTAGE },
    { id: 'aep-p2', name: 'Percentage of accredited graduate program', programAreaId: 'aep', type: 'Output', unit: IndicatorUnit.PERCENTAGE },
    
    // Research Program
    { id: 'rp-o1', name: 'Number of research outputs in the last three years utilized by the industry or by other beneficiaries', programAreaId: 'rp', type: 'Outcome', unit: IndicatorUnit.NUMBER },
    { id: 'rp-p1', name: 'Number of research outputs completed within the year', programAreaId: 'rp', type: 'Output', unit: IndicatorUnit.NUMBER },
    { id: 'rp-p2', name: 'Percentage of research outputs published in international-refereed or CHED recognized journal within the year', programAreaId: 'rp', type: 'Output', unit: IndicatorUnit.PERCENTAGE },

    // Technical Advisory Extension Program
    { id: 'taep-o1', name: 'Number of active partnership with LGUs, industries, NGOs, NGAs, SMEs, and other stakeholders as a result of Extension Activities', programAreaId: 'taep', type: 'Outcome', unit: IndicatorUnit.NUMBER },
    { id: 'taep-p1', name: 'Number of trainees weighted by the length of training', programAreaId: 'taep', type: 'Output', unit: IndicatorUnit.NUMBER },
    { id: 'taep-p2', name: 'Number of extension programs organized and supported consistent with the SUC’s mandated and priority programs', programAreaId: 'taep', type: 'Output', unit: IndicatorUnit.NUMBER },
    { id: 'taep-p3', name: 'Percentage of beneficiaries who rate the training course/s and advisory services as satisfactory or higher in terms of quality and relevance.', programAreaId: 'taep', type: 'Output', unit: IndicatorUnit.PERCENTAGE },
];


export const MOCK_USERS: User[] = [
    { id: 'user-1', name: 'Planning Admin', email: 'planning@parsu.edu.ph', role: UserRole.ADMIN, avatarUrl: 'https://i.pravatar.cc/150?u=user-1' },
    { id: 'user-2', name: 'Prof. Juan Dela Cruz', email: 'juan.c@psu.edu.ph', role: UserRole.SUBMISSION, college: 'College of Engineering and Computational Science', avatarUrl: 'https://i.pravatar.cc/150?u=user-2' },
    { id: 'user-3', name: 'Dr. Maria Clara', email: 'maria.c@psu.edu.ph', role: UserRole.VALIDATOR, assignedProgramAreaIds: ['hep', 'aep'], avatarUrl: 'https://i.pravatar.cc/150?u=user-3' },
    { id: 'user-4', name: 'John Smith', email: 'john.s@psu.edu.ph', role: UserRole.SUBMISSION, college: 'College of Arts and Humanities', avatarUrl: 'https://i.pravatar.cc/150?u=user-4' },
];

export const MOCK_TARGETS_2024: TargetData[] = [
    // Targets based on University Performance sheet
    { id: 't-hep-o1', indicatorId: 'hep-o1', year: 2024, annualTarget: 54 },
    { id: 't-hep-o2', indicatorId: 'hep-o2', year: 2024, annualTarget: 64 },
    { id: 't-hep-p1', indicatorId: 'hep-p1', year: 2024, annualTarget: 54 },
    { id: 't-hep-p2', indicatorId: 'hep-p2', year: 2024, annualTarget: 100 },

    { id: 't-aep-o1', indicatorId: 'aep-o1', year: 2024, annualTarget: 64 },
    { id: 't-aep-p1', indicatorId: 'aep-p1', year: 2024, annualTarget: 100 },
    { id: 't-aep-p2', indicatorId: 'aep-p2', year: 2024, annualTarget: 100 },

    { id: 't-rp-o1', indicatorId: 'rp-o1', year: 2024, annualTarget: 6 },
    { id: 't-rp-p1', indicatorId: 'rp-p1', year: 2024, annualTarget: 63 },
    { id: 't-rp-p2', indicatorId: 'rp-p2', year: 2024, annualTarget: 10 },

    { id: 't-taep-o1', indicatorId: 'taep-o1', year: 2024, annualTarget: 7 },
    { id: 't-taep-p1', indicatorId: 'taep-p1', year: 2024, annualTarget: 17750 },
    { id: 't-taep-p2', indicatorId: 'taep-p2', year: 2024, annualTarget: 11 },
    { id: 't-taep-p3', indicatorId: 'taep-p3', year: 2024, annualTarget: 98 },
];

export const MOCK_PERFORMANCE_DATA_2024: PerformanceData[] = COLLEGES.flatMap(college => 
    INDICATORS.map(indicator => {
        const target = MOCK_TARGETS_2024.find(t => t.indicatorId === indicator.id)?.annualTarget;
        let q1 = null, q2 = null, q3 = null, q4 = null;
        
        if (target) {
            const quarterTarget = target / 4;
            q1 = Math.random() > 0.1 ? parseFloat((quarterTarget * (0.8 + Math.random() * 0.4)).toFixed(2)) : null;
            q2 = Math.random() > 0.2 ? parseFloat((quarterTarget * (0.8 + Math.random() * 0.4)).toFixed(2)) : null;
            q3 = Math.random() > 0.3 ? parseFloat((quarterTarget * (0.8 + Math.random() * 0.4)).toFixed(2)) : null;
            q4 = Math.random() > 0.4 ? parseFloat((quarterTarget * (0.8 + Math.random() * 0.4)).toFixed(2)) : null;
        }

        return {
            id: `${college}-2024-${indicator.id}`,
            college: college,
            year: 2024,
            indicatorId: indicator.id,
            q1_actual: q1,
            q2_actual: q2,
            q3_actual: q3,
            q4_actual: q4,
        };
    })
);