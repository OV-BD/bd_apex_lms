import { db } from '../firebase';
import { doc, getDoc, collection, getDocs, setDoc, updateDoc } from 'firebase/firestore';

export type UserRole = 'Admin' | 'Manager' | 'Learner';

export interface UserProfile {
    'Employee Name': string;
    'Employee ID': string;
    'Work Email': string;
    'LMS Role': UserRole;
    'Job Title'?: string;
    'Department'?: string;
    'Direct Manager'?: string;
    'Profile Picture'?: string;
    'Preferred Language'?: string;
    skills?: string[];
    role: UserRole; // Helper for easier access
    name: string; // Helper for easier access
    [key: string]: any;
}

export const getAuthorizedUserProfile = async (email: string): Promise<UserProfile | null> => {
    if (!email.endsWith('@bairesdev.com')) {
        throw new Error('Access restricted to bairesdev.com domain.');
    }

    const docRef = doc(db, 'employees', email.toLowerCase());
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        return {
            ...data,
            role: data['LMS Role'] || 'Learner',
            name: data['Employee Name'] || 'User'
        };
    }
    return null;
};

export const getAllUserProfiles = async (): Promise<UserProfile[]> => {
    const querySnapshot = await getDocs(collection(db, 'employees'));
    return querySnapshot.docs.map(doc => {
        const data = doc.data() as UserProfile;
        return {
            ...data,
            role: data['LMS Role'] || 'Learner',
            name: data['Employee Name'] || 'User'
        };
    });
};

export const updateUserProfile = async (email: string, data: Partial<UserProfile>): Promise<void> => {
    const docRef = doc(db, 'employees', email.toLowerCase());
    await updateDoc(docRef, data);
};

export const createUserProfile = async (profile: UserProfile): Promise<void> => {
    const email = profile['Work Email'].toLowerCase();
    const docRef = doc(db, 'employees', email);
    await setDoc(docRef, profile);
};
