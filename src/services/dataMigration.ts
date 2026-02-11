import Papa from 'papaparse';
import type { ParseResult } from 'papaparse';
import { db } from '../firebase';
import { collection, doc, writeBatch, getDocs, query, limit } from 'firebase/firestore';

export interface EmployeeData {
    'Employee Name': string;
    'Employee ID': string;
    'Work Email': string;
    'LMS Role': 'Admin' | 'Manager' | 'Learner';
    [key: string]: any;
}

export const migrateEmployeesFromCSV = async (csvText: string) => {
    return new Promise((resolve, reject) => {
        Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            complete: async (results: ParseResult<EmployeeData>) => {
                try {
                    const data = results.data;
                    console.log(`Parsed ${data.length} employees. Starting upload...`);

                    const batchSize = 500;
                    for (let i = 0; i < data.length; i += batchSize) {
                        const batch = writeBatch(db);
                        const chunk = data.slice(i, i + batchSize);

                        chunk.forEach((employee) => {
                            if (employee['Work Email']) {
                                const employeeRef = doc(db, 'employees', employee['Work Email'].toLowerCase());
                                batch.set(employeeRef, {
                                    ...employee,
                                    updatedAt: new Date().toISOString()
                                });
                            }
                        });

                        await batch.commit();
                        console.log(`Uploaded batch ${Math.floor(i / batchSize) + 1}`);
                    }

                    resolve(data.length);
                } catch (error) {
                    reject(error);
                }
            },
            error: (error: any) => reject(error)
        });
    });
};

export const checkMigrationStatus = async () => {
    const employeesRef = collection(db, 'employees');
    const q = query(employeesRef, limit(1));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
};
