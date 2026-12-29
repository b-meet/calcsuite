import type { HeroContent } from '../pageHeroContent';

export interface University {
    /** Also the scenario's URL segment. */
    id: string;
    short: string;
    name: string;
    /** Percentage = (CGPA − subtract) × multiply */
    multiply: number;
    subtract: number;
    note: string;
    source: { label: string; url: string };
}

export const UNIVERSITIES: University[] = [
    {
        id: 'vtu', short: 'VTU', name: 'Visvesvaraya Technological University', multiply: 10, subtract: 0.75,
        note: 'VTU publishes this formula for the 2015, 2017 and 2018 schemes. On a newer scheme, check your grade card or ask your college before you use it on a form.',
        source: { label: 'VTU: CGPA standard formula', url: 'https://vtu.ac.in/en/cgpa-standard-formula/' },
    },
    {
        id: 'anna-university', short: 'Anna University', name: 'Anna University, Chennai', multiply: 10, subtract: 0,
        note: 'Autonomous colleges affiliated to Anna University can print their own rule on the grade sheet. If yours does, use that one.',
        source: { label: 'Anna University: CGPA to percentage conversion', url: 'https://acoe.annauniv.edu/download_forms/student_forms/CGPA_TO_PERCENTAGE_CONVERSION.pdf' },
    },
    {
        id: 'gtu', short: 'GTU', name: 'Gujarat Technological University', multiply: 10, subtract: 0.5,
        note: 'GTU uses the same formula for CPI, CGPA and SPI.',
        source: { label: 'GTU notification 1 of 2012', url: 'https://www.gtu.ac.in/ImpCircular/Notification_1_of_2012_Indicating_CPI_-CGPA_Equivalent_Class.pdf' },
    },
    {
        id: 'aktu', short: 'AKTU', name: 'Dr. A.P.J. Abdul Kalam Technical University, Lucknow', multiply: 10, subtract: 0,
        note: 'AKTU states the rule in its course ordinances, so check the one for your course and admission year.',
        source: { label: 'AKTU ordinance', url: 'https://aktu.ac.in/pdf/compendium/Compendiun%20B.Des%202019-20.pdf' },
    },
    {
        id: 'jntuh', short: 'JNTUH', name: 'Jawaharlal Nehru Technological University, Hyderabad', multiply: 10, subtract: 0.5,
        note: 'This is from the R22 B.Tech regulations. JNTU Kakinada and Anantapur are separate universities with their own rules.',
        source: { label: 'JNTUH R22 academic regulations', url: 'https://jntuh.ac.in/uploads/academics/R22B.Tech.RevisedAcademicRegulations2.pdf' },
    },
    {
        id: 'sppu', short: 'SPPU', name: 'Savitribai Phule Pune University', multiply: 8.9, subtract: 0,
        note: 'With this multiplier, a perfect 10 is 89%, and 6.75 is 60%.',
        source: { label: 'SPPU: conversion formula, August 2022', url: 'http://exam.unipune.ac.in/Docs/marksheet/Conversion%20Formula_22082022.pdf' },
    },
    {
        id: 'makaut', short: 'MAKAUT', name: 'Maulana Abul Kalam Azad University of Technology (formerly WBUT)', multiply: 10, subtract: 0.75,
        note: 'MAKAUT calls the final figure DGPA. Its notice gives 6.25 as 55%, 6.75 as 60% and 7.75 as 70%.',
        source: { label: 'MAKAUT: percentage from grade point', url: 'https://makautwb.ac.in/announcement/Process_to_Calculate_Percentage_From_Grade_Point.pdf' },
    },
    {
        id: 'cbse', short: 'CBSE', name: 'CBSE Class 10 (CGPA mark sheets)', multiply: 9.5, subtract: 0,
        note: 'This applies to the Class 10 certificates that show a CGPA, and CBSE calls the result indicative. Newer mark sheets show marks, so add those up instead.',
        source: { label: 'CBSE circular 24 of 2010', url: 'https://www.cbse.gov.in/circulars/cir24-2010.pdf' },
    },
    {
        id: 'delhi-university', short: 'Delhi University', name: 'University of Delhi', multiply: 9.5, subtract: 0,
        note: 'Delhi University notified this in October 2019 for its undergraduate CGPA courses.',
        source: { label: 'University of Delhi', url: 'https://www.du.ac.in/' },
    },
];

export function formulaText({ multiply, subtract }: Pick<University, 'multiply' | 'subtract'>): string {
    return subtract ? `(CGPA − ${subtract}) × ${multiply}` : `CGPA × ${multiply}`;
}

export function toPercent(cgpa: number, { multiply, subtract }: Pick<University, 'multiply' | 'subtract'>): number {
    return Math.min(100, Math.max(0, (cgpa - subtract) * multiply));
}

const show = (value: number) => `${Number(value.toFixed(2))}%`;

export function universityScenario(id: string) {
    const uni = UNIVERSITIES.find((u) => u.id === id)!;
    return {
        name: `${uni.short} CGPA to Percentage: ${formulaText(uni)}`,
        description: `Convert ${uni.short} CGPA to percentage with ${formulaText(uni)}. 8.0 CGPA is ${show(toPercent(8, uni))}. See the full table and the official source.`,
        keywords: [`${uni.short.toLowerCase()} cgpa to percentage`, `${uni.short.toLowerCase()} percentage calculator`, `cgpa to percentage formula ${uni.short.toLowerCase()}`],
        initialState: { university: uni.id },
    };
}

export function universityHero(id?: string): HeroContent | undefined {
    const uni = UNIVERSITIES.find((u) => u.id === id);
    if (!uni) return undefined;
    return {
        utilityLine: uni.name,
        answer: `For ${uni.short}, percentage = ${formulaText(uni)}. A CGPA of 8.0 is ${show(toPercent(8, uni))} and 7.0 is ${show(toPercent(7, uni))}. ${uni.note}`,
        chips: [],
        exampleTitle: 'Common values',
        exampleRows: [9, 8, 7, 6].map((cgpa) => ({ label: `CGPA ${cgpa.toFixed(1)}`, value: show(toPercent(cgpa, uni)) })),
    };
}
