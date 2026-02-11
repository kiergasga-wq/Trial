import React, { useState, useCallback, useMemo } from 'react';
import { INDICATORS, PROGRAM_AREAS } from '../constants';
import type { User, FileAttachment, Indicator } from '../types';
import { IndicatorUnit } from '../types';
import Button from './Button';
import Card from './Card';
import UploadIcon from './icons/UploadIcon';
import PaperclipIcon from './icons/PaperclipIcon';
import TrashIcon from './icons/TrashIcon';

interface NewSubmissionProps {
    user: User;
}

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// Mock function to simulate file upload
const mockUploadFile = (file: File): Promise<FileAttachment> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const newFile: FileAttachment = {
                id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                name: file.name,
                url: `/uploads/mock-${Date.now()}-${file.name}`,
                size: file.size,
            };
            console.log(`Mock uploaded ${file.name} to ${newFile.url}`);
            resolve(newFile);
        }, 500 + Math.random() * 1000); // Simulate network delay
    });
};


const NewSubmission: React.FC<NewSubmissionProps> = ({ user }) => {
    const [indicatorId, setIndicatorId] = useState('');
    const [quarter, setQuarter] = useState<'1' | '2' | '3' | '4'>('1');
    const [year, setYear] = useState(new Date().getFullYear());
    const [value, setValue] = useState('');
    const [valueError, setValueError] = useState<string | null>(null);
    const [remarks, setRemarks] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const selectedIndicator = useMemo(() => INDICATORS.find(i => i.id === indicatorId), [indicatorId]);

    const validateValue = useCallback((val: string, indicator: Indicator | undefined, checkRequired: boolean): boolean => {
        if (!indicator || indicator.unit === IndicatorUnit.NO_TARGET) {
            setValueError(null);
            return true;
        }

        if (checkRequired && !val.trim()) {
            setValueError('Accomplishment value is required.');
            return false;
        }
        
        if (!val.trim()) {
            setValueError(null);
            return true;
        }
        
        const numValue = parseFloat(val);
        if (isNaN(numValue)) {
            setValueError('Please enter a valid number.');
            return false;
        }
        
        if (numValue < 0) {
            setValueError('Value cannot be negative.');
            return false;
        }

        if (indicator.unit === IndicatorUnit.NUMBER && !Number.isInteger(numValue)) {
            setValueError('Please enter a whole number for this indicator.');
            return false;
        }

        setValueError(null);
        return true;
    }, []);

    const resetForm = () => {
        setIndicatorId('');
        setQuarter('1');
        setYear(new Date().getFullYear());
        setValue('');
        setRemarks('');
        setFiles([]);
        setValueError(null);
    };
    
    const handleIndicatorChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setIndicatorId(e.target.value);
        setValue('');
        setValueError(null);
    }, []);

    const handleValueChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setValue(newValue);
        validateValue(newValue, selectedIndicator, false);
    }, [selectedIndicator, validateValue]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(prevFiles => [...prevFiles, ...Array.from(e.target.files!)]);
        }
    };

    const removeFile = (fileName: string) => {
        setFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
    };
    
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };
    
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles && droppedFiles.length > 0) {
            setFiles(prevFiles => [...prevFiles, ...droppedFiles]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isValueValid = validateValue(value, selectedIndicator, true);
        
        if (!selectedIndicator) {
            alert('Please select a valid indicator.');
            return;
        }

        if (!isValueValid) {
            return;
        }
        
        setIsSubmitting(true);
        try {
            const uploadedAttachments = await Promise.all(
                files.map(file => mockUploadFile(file))
            );

            const submissionData = {
                college: user.college,
                indicator: selectedIndicator.name,
                quarter,
                year,
                value: parseFloat(value),
                remarks,
                attachments: uploadedAttachments,
            };
            
            console.log("New Submission:", submissionData);
            alert('Submission successful! (Check console for data)');
            resetForm();
        } catch (error) {
            console.error("Submission failed:", error);
            alert("There was an error during submission. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const isValueDisabled = !selectedIndicator || selectedIndicator.unit === IndicatorUnit.NO_TARGET;
    
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold text-gray-800">Create New Submission</h2>
                <p className="text-md text-gray-500 mt-1">Submit your quarterly accomplishment data.</p>
            </div>
            <Card>
                <form onSubmit={handleSubmit} className="space-y-8">
                    <div>
                        <h3 className="text-xl font-semibold text-gray-700 border-b pb-3 mb-6">Submission Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="indicator" className="block text-sm font-medium text-gray-700">Performance Indicator</label>
                                <select
                                    id="indicator"
                                    value={indicatorId}
                                    onChange={handleIndicatorChange}
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm"
                                >
                                    <option value="" disabled>Select an indicator</option>
                                    {PROGRAM_AREAS.map(area => (
                                        <optgroup key={area.id} label={area.name}>
                                            {INDICATORS.filter(ind => ind.programAreaId === area.id).map(indicator => (
                                                <option key={indicator.id} value={indicator.id}>{indicator.name}</option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            </div>
                             <div>
                                <label htmlFor="value" className="block text-sm font-medium text-gray-700">
                                    Accomplishment Value {selectedIndicator && `(${selectedIndicator.unit})`}
                                </label>
                                <input
                                    type="number"
                                    id="value"
                                    step={selectedIndicator?.unit === IndicatorUnit.NUMBER ? '1' : '0.01'}
                                    value={value}
                                    onChange={handleValueChange}
                                    required={!isValueDisabled}
                                    disabled={isValueDisabled}
                                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm ${
                                        valueError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                                    }`}
                                />
                                {valueError && <p className="mt-1 text-sm text-red-600">{valueError}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="quarter" className="block text-sm font-medium text-gray-700">Quarter</label>
                                    <select
                                        id="quarter"
                                        value={quarter}
                                        onChange={e => setQuarter(e.target.value as '1' | '2' | '3' | '4')}
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm"
                                    >
                                        <option value="1">Quarter 1</option>
                                        <option value="2">Quarter 2</option>
                                        <option value="3">Quarter 3</option>
                                        <option value="4">Quarter 4</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="year" className="block text-sm font-medium text-gray-700">Year</label>
                                    <input
                                        type="number"
                                        id="year"
                                        value={year}
                                        onChange={e => setYear(parseInt(e.target.value, 10))}
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="remarks" className="block text-sm font-medium text-gray-700">Remarks (Optional)</label>
                                <textarea
                                    id="remarks"
                                    rows={3}
                                    value={remarks}
                                    onChange={e => setRemarks(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm"
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-semibold text-gray-700 border-b pb-3 mb-6">Attachments</h3>
                        <div
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            className={`relative border-2 border-dashed rounded-lg p-12 text-center hover:border-psu-blue transition-colors ${
                                isDragging ? 'border-psu-blue bg-blue-50' : 'border-gray-300'
                            }`}
                        >
                            <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                            <p className="mt-2 text-sm text-gray-600">
                                Drag & drop files here or <span className="font-semibold text-psu-blue">click to browse</span>
                            </p>
                             <input type="file" multiple onChange={handleFileChange} className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer" />
                        </div>
                        {files.length > 0 && (
                            <div className="mt-6">
                                <h4 className="font-semibold text-gray-700">Attached Files:</h4>
                                <ul className="mt-2 divide-y divide-gray-200 border rounded-md">
                                    {files.map(file => (
                                        <li key={file.name} className="flex items-center justify-between p-3">
                                            <div className="flex items-center">
                                                <PaperclipIcon className="h-5 w-5 text-gray-500" />
                                                <span className="ml-3 text-sm font-medium text-gray-800">{file.name}</span>
                                                <span className="ml-2 text-sm text-gray-500">({formatBytes(file.size)})</span>
                                            </div>
                                            <button type="button" onClick={() => removeFile(file.name)} className="text-gray-500 hover:text-red-600">
                                                <TrashIcon />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="secondary" onClick={resetForm} disabled={isSubmitting}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting || !!valueError}>
                            {isSubmitting ? 'Submitting...' : 'Submit Accomplishment'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default NewSubmission;