import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { COLLEGES, INDICATORS, MOCK_PERFORMANCE_DATA_2024, MOCK_TARGETS_2024, PROGRAM_AREAS } from '../constants';
import { IndicatorUnit, User, UserRole } from '../types';
import TrophyIcon from './icons/TrophyIcon';

interface DashboardProps {
    onViewCollege: (college: string) => void;
    user: User;
}

const calculateOverallPerformance = (collegeName: string | null) => {
    const relevantData = collegeName 
        ? MOCK_PERFORMANCE_DATA_2024.filter(d => d.college === collegeName)
        : MOCK_PERFORMANCE_DATA_2024;

    let totalWeightedScore = 0;
    let totalPossibleScore = 0;

    INDICATORS.forEach(indicator => {
        const targetInfo = MOCK_TARGETS_2024.find(t => t.indicatorId === indicator.id);
        if (!targetInfo || targetInfo.annualTarget === null || indicator.unit === IndicatorUnit.NO_TARGET) {
            return;
        }

        const annualTarget = targetInfo.annualTarget;
        let totalActual = 0;

        if (collegeName) {
            const performance = relevantData.find(d => d.indicatorId === indicator.id);
            totalActual = (performance?.q1_actual || 0) + (performance?.q2_actual || 0) + (performance?.q3_actual || 0) + (performance?.q4_actual || 0);
        } else {
             totalActual = MOCK_PERFORMANCE_DATA_2024
                .filter(d => d.indicatorId === indicator.id)
                .reduce((sum, current) => sum + (current.q1_actual || 0) + (current.q2_actual || 0) + (current.q3_actual || 0) + (current.q4_actual || 0), 0);
        }
        
        let percentage = (annualTarget === 0) ? 0 : (totalActual / annualTarget) * 100;
        
        if (indicator.unit === IndicatorUnit.PERCENTAGE) {
             percentage = Math.min(percentage, 120);
        }

        totalWeightedScore += percentage;
        totalPossibleScore += 100;
    });
    
    if (totalPossibleScore === 0) return 0;
    return (totalWeightedScore / totalPossibleScore) * 100;
};

const calculateProgramAreaPerformance = (programAreaId: string) => {
    const programIndicators = INDICATORS.filter(i => i.programAreaId === programAreaId);
    if (programIndicators.length === 0) return 0;
    
    let totalWeightedScore = 0;
    let totalPossibleScore = 0;

    programIndicators.forEach(indicator => {
        const targetInfo = MOCK_TARGETS_2024.find(t => t.indicatorId === indicator.id);
        if (!targetInfo || targetInfo.annualTarget === null || indicator.unit === IndicatorUnit.NO_TARGET) {
            return;
        }

        const annualTarget = targetInfo.annualTarget;
        const totalActual = MOCK_PERFORMANCE_DATA_2024
            .filter(d => d.indicatorId === indicator.id)
            .reduce((sum, current) => sum + (current.q1_actual || 0) + (current.q2_actual || 0) + (current.q3_actual || 0) + (current.q4_actual || 0), 0);
        
        let percentage = (annualTarget === 0) ? 0 : (totalActual / annualTarget) * 100;

        if (indicator.unit === IndicatorUnit.PERCENTAGE) {
             percentage = Math.min(percentage, 120);
        }

        totalWeightedScore += percentage;
        totalPossibleScore += 100;
    });
    
    if (totalPossibleScore === 0) return 0;
    return (totalWeightedScore / totalPossibleScore) * 100;
};


const Dashboard: React.FC<DashboardProps> = ({ onViewCollege, user }) => {
    
    const universityPerformance = useMemo(() => calculateOverallPerformance(null), []);

    const collegePerformances = useMemo(() => {
        const collegesToDisplay = user.role === UserRole.SUBMISSION
            ? COLLEGES.filter(c => c === user.college)
            : COLLEGES;
            
        return collegesToDisplay.map(college => ({
            name: college,
            performance: calculateOverallPerformance(college),
        })).sort((a, b) => b.performance - a.performance);
    }, [user]);
    
    const programPerformanceData = useMemo(() => {
        return PROGRAM_AREAS.map(area => ({
            name: area.name.replace('PROGRAM', '').replace('TECHNICAL ADVISORY EXTENSION', 'EXTENSION').trim(),
            fullName: area.name,
            Accomplishment: parseFloat(calculateProgramAreaPerformance(area.id).toFixed(2))
        }));
    }, []);

    const getRankColor = (index: number) => {
        if (index === 0) return 'bg-psu-gold text-yellow-900';
        if (index === 1) return 'bg-slate-300 text-slate-800';
        if (index === 2) return 'bg-yellow-600 text-white';
        return 'bg-gray-200 text-gray-700';
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
                <p className="text-md text-gray-500 mt-1">FY 2024 University Performance Overview</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border-l-8 border-psu-blue">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-lg font-semibold text-gray-600">Overall University Accomplishment</h4>
                        <p className="text-5xl font-bold text-psu-blue mt-2">{universityPerformance.toFixed(2)}%</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Performance by Program Area</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={programPerformanceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" angle={-15} textAnchor="end" height={50} interval={0} />
                            <YAxis unit="%" domain={[0, 'dataMax + 10']} />
                            <Tooltip
                                formatter={(value, name, props) => [`${value}%`, props.payload.fullName]}
                                cursor={{ fill: 'rgba(0, 32, 91, 0.1)' }}
                            />
                            <Bar dataKey="Accomplishment" fill="#00205B" barSize={50} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center mb-4">
                    <TrophyIcon className="h-6 w-6 text-yellow-600 mr-3" />
                    <h3 className="text-xl font-bold text-gray-800">College Performance</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {user.role !== UserRole.SUBMISSION && <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16">Rank</th>}
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">College</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Accomplishment</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {collegePerformances.map((college, index) => (
                                <tr key={college.name} className="hover:bg-gray-50">
                                   {user.role !== UserRole.SUBMISSION && (
                                     <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`inline-flex items-center justify-center h-8 w-8 rounded-full text-sm font-bold ${getRankColor(index)}`}>
                                            {index + 1}
                                        </span>
                                    </td>
                                   )}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{college.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="flex items-center">
                                            <div className="w-full bg-gray-200 rounded-full h-4">
                                                <div className="bg-psu-blue h-4 rounded-full text-white text-xs flex items-center justify-center" style={{ width: `${Math.min(college.performance, 100)}%` }}>
                                                    {college.performance > 15 && `${college.performance.toFixed(2)}%`}
                                                </div>
                                            </div>
                                             <button onClick={() => onViewCollege(college.name)} className="ml-4 text-psu-blue hover:text-psu-dark-blue font-medium text-sm">View</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;