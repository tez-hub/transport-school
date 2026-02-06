// const mongoose = require('mongoose');
// const Salary = require('../models/Salary'); // Adjust import based on file structure

// /**
//  * Calculate the net salary after all deductions.
//  * @param {Number} grossSalary - The gross salary before deductions.
//  * @param {Object} advance - Any advance payment amount.
//  * @param {Object} saccoLoan - Any sacco or loan payment.
//  * @returns {Object} - The net salary and breakdown of deductions.
//  */
// const calculateNetSalary = (grossSalary, advance = 0, saccoLoan = 0) => {
//     // Deductions and contributions
//     const SHIF = grossSalary * 0.0275;
//     const NSSF_EMPLOYEE = grossSalary * 0.06;
//     const NSSF_EMPLOYER = grossSalary * 0.06;
//     const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015;
//     const HOUSING_LEVY_EMPLOYER = grossSalary * 0.015;

//     // PAYE calculation
//     let paye = 0;
//     let taxableIncome = grossSalary - 24000; // Remove minimum taxable income

//     if (taxableIncome > 0) {
//         const brackets = [
//             { limit: 8333, rate: 0.25 },
//             { limit: 467667, rate: 0.30 },
//             { limit: 300000, rate: 0.325 },
//             { limit: Infinity, rate: 0.35 },
//         ];

//         if (taxableIncome <= 24000) {
//             paye = taxableIncome * 0.10;
//         } else {
//             paye = 24000 * 0.10; // Apply 10% for first KES 24,000
//             for (const bracket of brackets) {
//                 if (taxableIncome <= bracket.limit) {
//                     paye += taxableIncome * bracket.rate;
//                     break;
//                 } else {
//                     paye += bracket.limit * bracket.rate;
//                     taxableIncome -= bracket.limit;
//                 }
//             }
//         }
//         // Apply personal relief
//         paye -= 2400;
//         paye = Math.max(paye, 0); // Ensure PAYE isn't negative
//     }

//     // Total employee deductions
//     const totalEmployeeDeductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;

//     // Total employer contributions (not deducted from employee salary, but reported)
//     const totalEmployerContributions = NSSF_EMPLOYER + HOUSING_LEVY_EMPLOYER;

//     // Net salary calculation
//     const netSalary = grossSalary - totalEmployeeDeductions;

//     return {
//         grossSalary,
//         netSalary,
//         deductions: {
//             SHIF,
//             NSSF_EMPLOYEE,
//             NSSF_EMPLOYER,
//             HOUSING_LEVY_EMPLOYEE,
//             HOUSING_LEVY_EMPLOYER,
//             paye,
//             advance,
//             saccoLoan,
//         },
//         totalEmployerContributions,
//     };
// };

// module.exports = { calculateNetSalary };

// // // Example usage:
// // const salaryData = calculateNetSalary(50000, 1000, 2000); // Gross salary: 50,000, Advance: 1,000, Sacco Loan: 2,000
// // console.log(salaryData);




// const mongoose = require('mongoose');
// const Salary = require('../models/Salary'); // Adjust import based on file structure

// /**
//  * Calculate the net salary after all deductions.
//  * @param {Number} grossSalary - The gross salary before deductions.
//  * @param {Object} advance - Any advance payment amount.
//  * @param {Object} saccoLoan - Any sacco or loan payment.
//  * @returns {Object} - The net salary and breakdown of deductions.
//  */
// const calculateNetSalary = (grossSalary, advance = 0, saccoLoan = 0) => {
//     // Deductions and contributions
//     const SHIF = grossSalary * 0.0275;
//     const NSSF_EMPLOYEE = grossSalary * 0.06;
//     const NSSF_EMPLOYER = grossSalary * 0.06;
//     const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015;
//     const HOUSING_LEVY_EMPLOYER = grossSalary * 0.015;

//     // PAYE calculation
//     let paye = 0;
//     let taxableIncome = grossSalary - 24000; // Remove minimum taxable income

//     if (taxableIncome > 0) {
//         const brackets = [
//             { limit: 8333, rate: 0.25 },
//             { limit: 467667, rate: 0.30 },
//             { limit: 300000, rate: 0.325 },
//             { limit: Infinity, rate: 0.35 },
//         ];

//         if (taxableIncome <= 24000) {
//             paye = taxableIncome * 0.10;
//         } else {
//             paye = 24000 * 0.10; // Apply 10% for first KES 24,000
//             for (const bracket of brackets) {
//                 if (taxableIncome <= bracket.limit) {
//                     paye += taxableIncome * bracket.rate;
//                     break;
//                 } else {
//                     paye += bracket.limit * bracket.rate;
//                     taxableIncome -= bracket.limit;
//                 }
//             }
//         }
//         // Apply personal relief
//         paye -= 2400;
//         paye = Math.max(paye, 0); // Ensure PAYE isn't negative
//     }

//     // Total employee deductions
//     const totalEmployeeDeductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;

//     // Total employer contributions (not deducted from employee salary, but reported)
//     const totalEmployerContributions = NSSF_EMPLOYER + HOUSING_LEVY_EMPLOYER;

//     // Net salary calculation
//     const netSalary = grossSalary - totalEmployeeDeductions;

//     return {
//         grossSalary,
//         netSalary,
//         deductions: {
//             SHIF: SHIF.toFixed(2),
//             NSSF_EMPLOYEE: NSSF_EMPLOYEE.toFixed(2),
//             HOUSING_LEVY_EMPLOYEE: HOUSING_LEVY_EMPLOYEE.toFixed(2),
//             PAYE: paye.toFixed(2),
//             Advance: advance.toFixed(2),
//             SaccoLoan: saccoLoan.toFixed(2),
//             TotalEmployeeDeductions: totalEmployeeDeductions.toFixed(2),
//         },
//         totalEmployerContributions: {
//             NSSF_EMPLOYER: NSSF_EMPLOYER.toFixed(2),
//             HOUSING_LEVY_EMPLOYER: HOUSING_LEVY_EMPLOYER.toFixed(2),
//             TotalEmployerContributions: totalEmployerContributions.toFixed(2),
//         },
//     };
// };

// module.exports = { calculateNetSalary };







// const calculateNetSalary = (grossSalary, advance = 0, saccoLoan = 0) => {
//     console.log("Gross Salary:", grossSalary);

//     const SHIF = grossSalary * 0.0275;
//     console.log("SHIF:", SHIF);

//     const NSSF_EMPLOYEE = grossSalary * 0.06;
//     console.log("NSSF Employee:", NSSF_EMPLOYEE);

//     const NSSF_EMPLOYER = grossSalary * 0.06;
//     console.log("NSSF Employer:", NSSF_EMPLOYER);

//     const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015;
//     console.log("Housing Levy Employee:", HOUSING_LEVY_EMPLOYEE);

//     const HOUSING_LEVY_EMPLOYER = grossSalary * 0.015;
//     console.log("Housing Levy Employer:", HOUSING_LEVY_EMPLOYER);

//     let paye = 0;
//     let taxableIncome = grossSalary - 24000; // Remove minimum taxable income
//     console.log("Taxable Income:", taxableIncome);

//     if (taxableIncome > 0) {
//         const brackets = [
//             { limit: 8333, rate: 0.25 },
//             { limit: 467667, rate: 0.30 },
//             { limit: 300000, rate: 0.325 },
//             { limit: Infinity, rate: 0.35 },
//         ];

//         if (taxableIncome <= 24000) {
//             paye = taxableIncome * 0.10;
//         } else {
//             paye = 24000 * 0.10; // Apply 10% for first KES 24,000
//             for (const bracket of brackets) {
//                 if (taxableIncome <= bracket.limit) {
//                     paye += taxableIncome * bracket.rate;
//                     break;
//                 } else {
//                     paye += bracket.limit * bracket.rate;
//                     taxableIncome -= bracket.limit;
//                 }
//             }
//         }
//         paye -= 2400; // Personal relief
//         paye = Math.max(paye, 0);
//     }
//     console.log("PAYE:", paye);

//     const totalEmployeeDeductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;
//     console.log("Total Employee Deductions:", totalEmployeeDeductions);

//     const netSalary = grossSalary - totalEmployeeDeductions;
//     console.log("Net Salary:", netSalary);

//     return {
//         grossSalary,
//         netSalary,
//         deductions: {
//             shif: SHIF.toFixed(2),
//             nssfEmployee: NSSF_EMPLOYEE.toFixed(2),
//             housingLevyEmployee: HOUSING_LEVY_EMPLOYEE.toFixed(2),
//             paye: paye.toFixed(2),
//         },
//         totalEmployerContributions: {
//             nssfEmployer: NSSF_EMPLOYER.toFixed(2),
//             housingLevyEmployer: HOUSING_LEVY_EMPLOYER.toFixed(2),
//         },
//     };
// };




// const calculateSalary = (grossSalary, advance, saccoLoan) => {
//     const SHIF = grossSalary * 0.0275;
//     const NSSF_EMPLOYEE = grossSalary * 0.06;
//     const NSSF_EMPLOYER = grossSalary * 0.06;
//     const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015;
//     const HOUSING_LEVY_EMPLOYER = grossSalary * 0.015;

//     let paye = 0;
//     let taxableIncome = grossSalary - 24000; // Deduct minimum taxable income
//     if (taxableIncome > 0) {
//         // Tax brackets based on Finance Act 2023
//         const brackets = [
//             { limit: 8333, rate: 0.25 },
//             { limit: 467667, rate: 0.30 },
//             { limit: 300000, rate: 0.325 },
//             { limit: Infinity, rate: 0.35 },
//         ];

//         paye = 24000 * 0.10; // Apply 10% for the first 24,000
//         for (const bracket of brackets) {
//             if (taxableIncome <= bracket.limit) {
//                 paye += taxableIncome * bracket.rate;
//                 break;
//             } else {
//                 paye += bracket.limit * bracket.rate;
//                 taxableIncome -= bracket.limit;
//             }
//         }
//         paye -= 2400; // Apply personal relief
//         paye = Math.max(paye, 0); // Ensure PAYE is non-negative
//     }

//     const totalDeductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;
//     const netSalary = grossSalary - totalDeductions;

//     return {
//         grossSalary,
//         netSalary,
//         deductions: {
//             shif: SHIF.toFixed(2),
//             nssfEmployee: NSSF_EMPLOYEE.toFixed(2),
//             housingLevyEmployee: HOUSING_LEVY_EMPLOYEE.toFixed(2),
//             paye: paye.toFixed(2),
//         },
//         totalEmployerContributions: {
//             nssfEmployer: NSSF_EMPLOYER.toFixed(2),
//             housingLevyEmployer: HOUSING_LEVY_EMPLOYER.toFixed(2),
//         },
//     };
// };




// const calculateSalary = (grossSalary, advance = 0, saccoLoan = 0) => {
//     // Define constants for deductions and relief
//     const NSSF_RATE = 0.06;
//     const SHIF_RATE = 0.0275;
//     const HOUSING_LEVY_RATE = 0.015;
//     const PERSONAL_RELIEF = 2400; // Fixed monthly relief in KES

//     // Step 1: Calculate NSSF, SHIF, and Housing Levy
//     const nssf = Math.min(grossSalary * NSSF_RATE); // Capped at 2,160
//     const shif = grossSalary * SHIF_RATE;
//     const housingLevy = grossSalary * HOUSING_LEVY_RATE;

//     // Step 2: Calculate Taxable Pay
//     const taxablePay = grossSalary - (nssf + shif + housingLevy);

//     console.log("Taxable pay: ", taxablePay)

//     // Step 3: Calculate PAYE based on tax brackets
//     let paye = 0;
//     const brackets = [
//         { limit: 24000, rate: 0.10 },
//         { limit: 8333, rate: 0.25 },
//         { limit: 467667, rate: 0.30 },
//         { limit: 300000, rate: 0.325 },
//         { limit: Infinity, rate: 0.35 },
//     ];
//     let remainingIncome = taxablePay;

//     for (const bracket of brackets) {
//         if (remainingIncome <= 0) break;
//         const taxableAmount = Math.min(remainingIncome, bracket.limit);
//         paye += taxableAmount * bracket.rate;
//         remainingIncome -= taxableAmount;
//     }

//     // Apply personal relief
//     paye -= PERSONAL_RELIEF;
//     paye = Math.max(paye, 0); // Ensure PAYE is non-negative

//     // Step 4: Calculate Total Deductions
//     const totalDeductions = nssf + shif + housingLevy + paye + advance + saccoLoan;

//     // Step 5: Calculate Net Pay
//     const netPay = grossSalary - totalDeductions;

//     // Step 6: Return Detailed Breakdown
//     return {
//         grossSalary: grossSalary.toFixed(2),
//         nssf: nssf.toFixed(2),
//         shif: shif.toFixed(2),
//         housingLevy: housingLevy.toFixed(2),
//         taxablePay: taxablePay.toFixed(2),
//         incomeTax: paye.toFixed(2),
//         personalRelief: PERSONAL_RELIEF.toFixed(2),
//         payAfterTax: (taxablePay - paye).toFixed(2),
//         netPay: netPay.toFixed(2),
//         deductions: {
//             total: totalDeductions.toFixed(2),
//             advance: advance.toFixed(2),
//             saccoLoan: saccoLoan.toFixed(2),
//         },
//     };
// };





const calculateSalary = (grossSalary, advance = 0, saccoLoan = 0) => {
    // Define constants for deductions and relief
    const NSSF_RATE = 0.06;
    const NSSF_CAP = 2160; // Maximum NSSF contribution for the employee
    const SHIF_RATE = 0.0275;
    const HOUSING_LEVY_RATE = 0.015;
    const PERSONAL_RELIEF = 2400; // Fixed monthly relief in KES

    // Step 1: Calculate NSSF (Employee's contribution), SHIF, and Housing Levy
    const nssfEmployee = Math.min(grossSalary * NSSF_RATE, NSSF_CAP); // Employee's capped NSSF
    const shif = grossSalary * SHIF_RATE; // Standard SHIF contribution
    const housingLevy = grossSalary * HOUSING_LEVY_RATE; // Housing levy contribution

    // Step 2: Calculate Taxable Pay
    const taxablePay = grossSalary - (nssfEmployee + shif + housingLevy);

    // Step 3: Calculate PAYE based on tax brackets
    let paye = 0;
    const brackets = [
        { limit: 24000, rate: 0.10 },
        { limit: 8333, rate: 0.25 },
        { limit: 467667, rate: 0.30 },
        { limit: 300000, rate: 0.325 },
        { limit: Infinity, rate: 0.35 },
    ];
    let remainingIncome = taxablePay;

    for (const bracket of brackets) {
        if (remainingIncome <= 0) break;
        const taxableAmount = Math.min(remainingIncome, bracket.limit);
        paye += taxableAmount * bracket.rate;
        remainingIncome -= taxableAmount;
    }

    // Apply personal relief
    paye -= PERSONAL_RELIEF;
    paye = Math.max(paye, 0); // Ensure PAYE is non-negative

    // Step 4: Calculate Total Deductions
    const totalDeductions = nssfEmployee + shif + housingLevy + paye + advance + saccoLoan;

    // Step 5: Calculate Net Pay
    const netPay = grossSalary - totalDeductions;

    // Step 6: Return Detailed Breakdown
    return {
        grossSalary: grossSalary.toFixed(2),
        nssf: nssfEmployee.toFixed(2), // Only employee contribution
        shif: shif.toFixed(2),
        housingLevy: housingLevy.toFixed(2),
        taxablePay: taxablePay.toFixed(2),
        incomeTax: paye.toFixed(2),
        personalRelief: PERSONAL_RELIEF.toFixed(2),
        payAfterTax: (taxablePay - paye).toFixed(2),
        netPay: netPay.toFixed(2),
        deductions: {
            total: totalDeductions.toFixed(2),
            advance: advance.toFixed(2),
            saccoLoan: saccoLoan.toFixed(2),
        },
    };
};

module.exports = {
    calculateSalary
}