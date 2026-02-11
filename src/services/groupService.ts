import { db } from '../firebase';
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    query,
    where,
    arrayUnion,
    arrayRemove,
    serverTimestamp
} from 'firebase/firestore';

export type GroupType = 'Group' | 'Class' | 'Wave';

export interface Group {
    id: string;
    name: string;
    type: GroupType;
    parentId?: string;
    members: string[];
    createdAt: any;
}

const groupsCollection = collection(db, 'groups');

export const createGroup = async (name: string, type: GroupType, parentId?: string): Promise<string> => {
    const docRef = await addDoc(groupsCollection, {
        name,
        type,
        parentId: parentId || null,
        members: [],
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const getGroups = async (): Promise<Group[]> => {
    const snapshot = await getDocs(groupsCollection);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    })) as Group[];
};

export const getGroupsByType = async (type: GroupType): Promise<Group[]> => {
    const q = query(groupsCollection, where('type', '==', type));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    })) as Group[];
};

export const updateGroupName = async (id: string, name: string): Promise<void> => {
    const docRef = doc(db, 'groups', id);
    await updateDoc(docRef, { name });
};

export const deleteGroup = async (id: string): Promise<void> => {
    const docRef = doc(db, 'groups', id);
    await deleteDoc(docRef);
};

export const assignUsersToGroup = async (groupId: string, userEmails: string[]): Promise<void> => {
    const docRef = doc(db, 'groups', groupId);
    await updateDoc(docRef, {
        members: arrayUnion(...userEmails)
    });
};

export const removeUsersFromGroup = async (groupId: string, userEmails: string[]): Promise<void> => {
    const docRef = doc(db, 'groups', groupId);
    await updateDoc(docRef, {
        members: arrayRemove(...userEmails)
    });
};
