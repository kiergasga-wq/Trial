import React, { useState, useMemo } from 'react';
import { PROGRAM_AREAS, INDICATORS, MOCK_TARGETS_2024, MOCK_PERFORMANCE_DATA_2024, COLLEGES } from '../constants';
import type { Indicator, TargetData, PerformanceData } from '../types';
import { UserRole, IndicatorUnit } from '../types';
import Button from './Button';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';

interface PerformanceMatrixProps {
    college: string;
    year: number;
    userRole: UserRole;
    onBackToDashboard: () => void;
}

const PerformanceMatrix: React.FC<PerformanceMatrixProps> = ({ college, year, userRole, onBackToDashboard }) => {
    const [editMode, setEditMode] = useState<'accomplishments' | 'targets' | null>(null);
    const [performanceData, setPerformanceData] = useState<PerformanceData[]>(MOCK_PERFORMANCE_DATA_2024);
    const [targetData, setTargetData] = useState<TargetData[]>(MOCK_TARGETS_2024);

    const isUniversityView = college === 'UNIVERSITY';

    const getPerformanceIndicator = (percentage: number): { color: string; icon: React.ReactNode } => {
        if (percentage >= 100) {
            return {
                color: 'bg-green-50 text-green-700',
                icon: <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
            };
        }
        if (percentage >= 75) {
            return {
                color: 'bg-yellow-50 text-yellow-700',
                icon: <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500 mr-2 flex-shrink-0" />
            };
        }
        return { // This covers < 75%
            color: 'bg-red-50 text-red-700',
            icon: <XCircleIcon className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
        };
    };

    const handleDataChange = (indicatorId: string, quarter: 'q1_actual' | 'q2_actual' | 'q3_actual' | 'q4_actual', value: string) => {
        const numericValue = value === '' ? null : parseFloat(value);
        if (isNaN(numericValue as any) && numericValue !== null) return;

        setPerformanceData(prevData => {
            const existingEntryIndex = prevData.findIndex(d => d.indicatorId === indicatorId && d.college === college);
            if (existingEntryIndex > -1) {
                const updatedData = [...prevData];
                updatedData[existingEntryIndex] = { ...updatedData[existingEntryIndex], [quarter]: numericValue };
                return updatedData;
            } else {
                return [...prevData, {
                    id: `${college}-${year}-${indicatorId}`,
                    college,
                    year,
                    indicatorId,
                    q1_actual: null,
                    q2_actual: null,
                    q3_actual: null,
                    q4_actual: null,
                    [quarter]: numericValue,
                }];
            }
        });
    };
    
    const handleTargetChange = (indicatorId: string, field: 'annualTarget', value: string) => {
         const numericValue = value === '' ? null : parseFloat(value);
        if (isNaN(numericValue as any) && numericValue !== null) return;
        
        setTargetData(prevData => {
            return prevData.map(t => t.indicatorId === indicatorId ? {...t, [field]: numericValue } : t);
        })
    };

    const toggleEditMode = () => {
        if(userRole === UserRole.ADMIN) setEditMode(current => current === 'targets' ? null : 'targets');
        if(userRole === UserRole.SUBMISSION) setEditMode(current => current === 'accomplishments' ? null : 'accomplishments');
    }

    const formatValue = (value: number | null | undefined, unit: IndicatorUnit) => {
        if (value === null || value === undefined) return '';
        if (unit === IndicatorUnit.PERCENTAGE) return `${value.toFixed(2)}%`;
        return value.toLocaleString();
    }
    
    const getAggregatedData = (indicatorId: string, field: 'q1_actual' | 'q2_actual' | 'q3_actual' | 'q4_actual' | 'annualTarget') => {
        if (field === 'annualTarget') {
            const target = MOCK_TARGETS_2024.find(t => t.indicatorId === indicatorId);
            return target?.annualTarget || null; // For simplicity, university target is the base target. Could be sum if applicable.
        } else {
            return MOCK_PERFORMANCE_DATA_2024
                .filter(d => d.indicatorId === indicatorId)
                .reduce((sum, item) => sum + (item[field] || 0), 0);
        }
    };


    const renderHeader = () => (
        <thead>
            <tr className="bg-gray-100">
                <th rowSpan={2} className="px-4 py-2 border text-left text-sm font-semibold text-gray-700 w-1/3">Performance Indicators</th>
                <th rowSpan={2} className="px-4 py-2 border text-center text-sm font-semibold text-gray-700">Target [A]</th>
                <th colSpan={5} className="px-4 py-2 border text-center text-sm font-semibold text-white bg-psu-blue">Accomplishment</th>
                <th rowSpan={2} className="px-4 py-2 border text-center text-sm font-semibold text-gray-700">Percentage [B/A]*100</th>
            </tr>
            <tr className="bg-gray-100">
                <th className="px-2 py-2 border text-center text-sm font-semibold text-gray-600">Q1</th>
                <th className="px-2 py-2 border text-center text-sm font-semibold text-gray-600">Q2</th>
                <th className="px-2 py-2 border text-center text-sm font-semibold text-gray-600">Q3</th>
                <th className="px-2 py-2 border text-center text-sm font-semibold text-gray-600">Q4</th>
                <th className="px-2 py-2 border text-center text-sm font-semibold text-gray-600">Total [B]</th>
            </tr>
        </thead>
    );

    const renderIndicatorRow = (indicator: Indicator) => {
        const targetInfo = targetData.find(t => t.indicatorId === indicator.id && t.year === year);
        
        let q1 = null, q2 = null, q3 = null, q4 = null;
        if (isUniversityView) {
            q1 = getAggregatedData(indicator.id, 'q1_actual');
            q2 = getAggregatedData(indicator.id, 'q2_actual');
            q3 = getAggregatedData(indicator.id, 'q3_actual');
            q4 = getAggregatedData(indicator.id, 'q4_actual');
        } else {
            const data = performanceData.find(d => d.indicatorId === indicator.id && d.college === college && d.year === year);
            q1 = data?.q1_actual ?? null;
            q2 = data?.q2_actual ?? null;
            q3 = data?.q3_actual ?? null;
            q4 = data?.q4_actual ?? null;
        }

        const total = (q1 || 0) + (q2 || 0) + (q3 || 0) + (q4 || 0);
        const annualTarget = targetInfo?.annualTarget;
        const percentage = (annualTarget && total && annualTarget > 0) ? (total / annualTarget) * 100 : 0;
        const performanceStyle = getPerformanceIndicator(percentage);
        const isAccomplishmentEditable = editMode === 'accomplishments' && !isUniversityView;

        return (
            <tr key={indicator.id} className="hover:bg-gray-50 even:bg-white odd:bg-gray-50/50">
                <td className="px-4 py-2 border text-sm text-psu-blue font-medium">{indicator.name}</td>
                <td className="px-4 py-2 border text-center text-sm font-semibold">
                    {editMode === 'targets' ? (
                         <input 
                            type="number"
                            step="0.01" 
                            className="w-24 text-center p-1 rounded border-gray-300 shadow-sm"
                            value={annualTarget ?? ''}
                            onChange={(e) => handleTargetChange(indicator.id, 'annualTarget', e.target.value)}
                         />
                    ) : (
                        annualTarget ? formatValue(annualTarget, indicator.unit) : 'No Target'
                    )}
                </td>
                <td className="px-2 py-2 border text-center text-sm w-20">
                    {isAccomplishmentEditable ? <input type="number" step="0.01" className="w-full text-center p-1 rounded border-gray-300 shadow-sm" value={q1 ?? ''} onChange={e => handleDataChange(indicator.id, 'q1_actual', e.target.value)} /> : formatValue(q1, indicator.unit)}
                </td>
                <td className="px-2 py-2 border text-center text-sm w-20">
                    {isAccomplishmentEditable ? <input type="number" step="0.01" className="w-full text-center p-1 rounded border-gray-300 shadow-sm" value={q2 ?? ''} onChange={e => handleDataChange(indicator.id, 'q2_actual', e.target.value)} /> : formatValue(q2, indicator.unit)}
                </td>
                <td className="px-2 py-2 border text-center text-sm w-20">
                    {isAccomplishmentEditable ? <input type="number" step="0.01" className="w-full text-center p-1 rounded border-gray-300 shadow-sm" value={q3 ?? ''} onChange={e => handleDataChange(indicator.id, 'q3_actual', e.target.value)} /> : formatValue(q3, indicator.unit)}
                </td>
                <td className="px-2 py-2 border text-center text-sm w-20">
                    {isAccomplishmentEditable ? <input type="number" step="0.01" className="w-full text-center p-1 rounded border-gray-300 shadow-sm" value={q4 ?? ''} onChange={e => handleDataChange(indicator.id, 'q4_actual', e.target.value)} /> : formatValue(q4, indicator.unit)}
                </td>
                <td className="px-4 py-2 border text-center text-sm font-semibold">{formatValue(total > 0 ? total : null, indicator.unit)}</td>
                <td className={`px-4 py-2 border text-sm font-bold ${annualTarget ? performanceStyle.color : 'bg-gray-50 text-gray-500'}`}>
                    {annualTarget ? (
                        <div className="flex items-center justify-center">
                            {performanceStyle.icon}
                            <span>{`${percentage.toFixed(2)}%`}</span>
                        </div>
                    ) : (
                        <span>-</span>
                    )}
                </td>
            </tr>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                {!isUniversityView && <button onClick={onBackToDashboard} className="text-sm text-gray-600 hover:text-psu-blue mb-2">&larr; Back to Dashboard</button>}
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800">
                           {isUniversityView ? 'University Performance' : college}
                        </h2>
                        <p className="text-md text-gray-500 mt-1">Monitoring of Accomplishment vis-a-vis Indicators in Physical Targets FY {year}</p>
                    </div>
                     <div>
                        {userRole === UserRole.ADMIN && !editMode && (
                             <Button onClick={toggleEditMode}>Set Targets</Button>
                        )}
                        {userRole === UserRole.SUBMISSION && !isUniversityView && !editMode && (
                            <Button onClick={toggleEditMode}>Edit Accomplishments</Button>
                        )}
                        {editMode && (
                            <div className="flex space-x-2">
                                <Button variant="secondary" onClick={() => setEditMode(null)}>Cancel</Button>
                                <Button onClick={() => setEditMode(null)}>Save Changes</Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse border border-gray-300">
                        {renderHeader()}
                        <tbody>
                            {PROGRAM_AREAS.map(area => {
                                const outcomeIndicators = INDICATORS.filter(ind => ind.programAreaId === area.id && ind.type === 'Outcome');
                                const outputIndicators = INDICATORS.filter(ind => ind.programAreaId === area.id && ind.type === 'Output');
                                
                                return (
                                    <React.Fragment key={area.id}>
                                        <tr>
                                            <td colSpan={8} className="px-4 py-2 border bg-psu-dark-blue text-white font-bold text-md">{area.name}</td>
                                        </tr>
                                        {outcomeIndicators.length > 0 && (
                                            <tr>
                                                <td colSpan={8} className="px-4 py-1 border bg-gray-200 text-gray-700 font-semibold text-sm">Outcome Indicators</td>
                                            </tr>
                                        )}
                                        {outcomeIndicators.map(renderIndicatorRow)}
                                        {outputIndicators.length > 0 && (
                                            <tr>
                                                <td colSpan={8} className="px-4 py-1 border bg-gray-200 text-gray-700 font-semibold text-sm">Output Indicators</td>
                                            </tr>
                                        )}
                                        {outputIndicators.map(renderIndicatorRow)}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PerformanceMatrix;