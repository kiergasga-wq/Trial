import { GoogleGenAI } from "@google/genai";
import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Label } from 'recharts';
import { COLLEGES, INDICATORS, MOCK_PERFORMANCE_DATA_2024, MOCK_TARGETS_2024, PROGRAM_AREAS } from '../constants';
import type { User } from '../types';
import { IndicatorUnit, UserRole } from '../types';
import Button from './Button';
import Card from './Card';

// Helper functions for performance calculation
const calculateIndicatorPerformance = (indicatorId: string) => {
    const targetInfo = MOCK_TARGETS_2024.find(t => t.indicatorId === indicatorId);
    if (!targetInfo || targetInfo.annualTarget === null) return 0;

    const totalActual = MOCK_PERFORMANCE_DATA_2024
        .filter(d => d.indicatorId === indicatorId)
        .reduce((sum, current) => sum + (current.q1_actual || 0) + (current.q2_actual || 0) + (current.q3_actual || 0) + (current.q4_actual || 0), 0);
    
    const percentage = (targetInfo.annualTarget === 0) ? 0 : (totalActual / targetInfo.annualTarget) * 100;
    return parseFloat(percentage.toFixed(2));
};

const calculateOverallPerformance = (collegeName: string | null) => {
    const relevantData = collegeName 
        ? MOCK_PERFORMANCE_DATA_2024.filter(d => d.college === collegeName)
        : MOCK_PERFORMANCE_DATA_2024;

    let totalWeightedScore = 0;
    let totalPossibleScore = 0;

    INDICATORS.forEach(indicator => {
        const targetInfo = MOCK_TARGETS_2024.find(t => t.indicatorId === indicator.id);
        if (!targetInfo || targetInfo.annualTarget === null || indicator.unit === IndicatorUnit.NO_TARGET) return;
        
        let totalActual = 0;
        if (collegeName) {
            const performance = relevantData.find(d => d.indicatorId === indicator.id);
            totalActual = (performance?.q1_actual || 0) + (performance?.q2_actual || 0) + (performance?.q3_actual || 0) + (performance?.q4_actual || 0);
        } else {
             totalActual = MOCK_PERFORMANCE_DATA_2024
                .filter(d => d.indicatorId === indicator.id)
                .reduce((sum, current) => sum + (current.q1_actual || 0) + (current.q2_actual || 0) + (current.q3_actual || 0) + (current.q4_actual || 0), 0);
        }
        
        const percentage = (targetInfo.annualTarget === 0) ? 0 : (totalActual / targetInfo.annualTarget) * 100;
        totalWeightedScore += (indicator.unit === IndicatorUnit.PERCENTAGE) ? Math.min(percentage, 120) : percentage;
        totalPossibleScore += 100;
    });
    
    return (totalPossibleScore === 0) ? 0 : (totalWeightedScore / totalPossibleScore) * 100;
};

interface AnalyticsProps {
    user: User;
}

const Analytics: React.FC<AnalyticsProps> = ({ user }) => {
    const [aiInterpretation, setAiInterpretation] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState('');

    const indicatorPerformanceData = useMemo(() => {
        return INDICATORS.map(ind => ({
            name: ind.id.toUpperCase(),
            fullName: ind.name,
            Accomplishment: calculateIndicatorPerformance(ind.id)
        }));
    }, []);

    const collegePerformanceData = useMemo(() => {
        const universityPerformance = { name: 'University Average', Performance: parseFloat(calculateOverallPerformance(null).toFixed(2)) };

        if (user.role === UserRole.SUBMISSION && user.college) {
            const myCollegePerformance = { name: user.college, Performance: parseFloat(calculateOverallPerformance(user.college).toFixed(2)) };
            return [myCollegePerformance, universityPerformance];
        }

        const allColleges = COLLEGES.map(college => ({
            name: college.replace('College of ', '').replace(' (', '\n('),
            Performance: parseFloat(calculateOverallPerformance(college).toFixed(2)),
        })).sort((a,b) => b.Performance - a.Performance);
        
        return [universityPerformance, ...allColleges];
    }, [user]);

    const handleGenerateInterpretation = async () => {
        setIsGenerating(true);
        setError('');
        setAiInterpretation('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            const dataForAI = {
                overallUniversityPerformance: `${calculateOverallPerformance(null).toFixed(2)}%`,
                performanceByIndicator: indicatorPerformanceData.map(p => ({ indicator: p.fullName, accomplishment: `${p.Accomplishment}%`})),
                collegePerformances: collegePerformanceData.map(c => ({ college: c.name.replace('\n', ''), performance: `${c.Performance}%` })),
            };
            
            const prompt = `
                You are an expert data analyst for a university's planning office.
                Analyze the following physical target accomplishment data for the fiscal year 2024.
                Provide a concise, professional interpretation in markdown format.
                Start with a 1-2 sentence executive summary.
                Then, create bullet points for Key Strengths and Areas for Improvement.
                Finally, offer one strategic recommendation.

                Data:
                ${JSON.stringify(dataForAI, null, 2)}
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            
            setAiInterpretation(response.text);

        } catch (err) {
            console.error(err);
            setError('Failed to generate AI interpretation. Please check the API key and try again.');
        } finally {
            setIsGenerating(false);
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-gray-800">Performance Analytics</h2>
                <p className="text-md text-gray-500 mt-1">Deep dive into the university's performance data for FY 2024.</p>
            </div>

            <Card>
                <h3 className="text-xl font-bold text-gray-800 mb-4">University Performance by Indicator</h3>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={indicatorPerformanceData} margin={{ top: 5, right: 20, left: -10, bottom: 70 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} />
                        <YAxis unit="%" domain={[0, 'dataMax + 20']}>
                            <Label value="Accomplishment (%)" angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} />
                        </YAxis>
                        <Tooltip
                             formatter={(value, name, props) => [`${value}%`, props.payload.fullName]}
                             cursor={{ fill: 'rgba(0, 32, 91, 0.1)' }}
                        />
                        <Bar dataKey="Accomplishment" fill="#00693e" />
                    </BarChart>
                </ResponsiveContainer>
            </Card>
            
            <Card>
                <h3 className="text-xl font-bold text-gray-800 mb-4">College Performance Comparison</h3>
                <ResponsiveContainer width="100%" height={500}>
                    <BarChart data={collegePerformanceData} layout="vertical" margin={{ top: 5, right: 30, left: 150, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" unit="%" domain={[0, 'dataMax + 10']}>
                             <Label value="Overall Accomplishment (%)" position="insideBottom" offset={-5} />
                        </XAxis>
                        <YAxis type="category" dataKey="name" width={150} interval={0} style={{ fontSize: '12px' }}/>
                        <Tooltip formatter={(value) => `${value}%`} cursor={{ fill: 'rgba(0, 32, 91, 0.1)' }}/>
                        <Bar dataKey="Performance" fill="#00205B" barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">AI-Based Interpretation</h3>
                    <Button onClick={handleGenerateInterpretation} disabled={isGenerating}>
                        {isGenerating ? 'Generating...' : 'Generate AI Interpretation'}
                    </Button>
                </div>
                {isGenerating && <div className="text-center p-8">Generating analysis...</div>}
                {error && <div className="text-red-600 bg-red-100 p-4 rounded-md">{error}</div>}
                {aiInterpretation && (
                    <div className="prose max-w-none p-4 bg-gray-50 rounded-lg whitespace-pre-wrap font-sans">
                        {aiInterpretation}
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Analytics;
