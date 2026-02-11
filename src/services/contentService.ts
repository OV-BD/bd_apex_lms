import { db } from '../firebase';
import { collection, query, onSnapshot, doc, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

export type ModuleType = 'video' | 'quiz' | 'scorm' | 'task' | 'reading' | 'assessment' | 'workshop' | 'link';

export interface ContentMetadata {
    name: string;
    shortDescription: string;
    longDescription: string;
    thumbnail: string;
    banner?: string;
    estimatedDuration?: string;
    skills: string[];
    tags: string[];
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    language: string;
    ownerId: string;
    authorName: string;
    programId?: string; // For Program mapping/Inheritance
}

export interface CompletionCriteria {
    type: 'viewed' | 'passed' | 'manual' | 'manager_approval';
    value?: number; // e.g., 100 for viewed 100%, or 80 for score 80
}

export interface ModuleData {
    type: ModuleType;
    resourceUrl?: string;
    completionCriteria: CompletionCriteria;
    resources?: { name: string, url: string }[];
    prerequisites?: string[]; // Module IDs
    contentBody?: string; // For RTE/Notion-style articles
}

export interface CourseItem {
    id: string; // Module ID
    sortOrder: number;
}

export interface CourseData {
    items: CourseItem[];
    sequential: boolean;
    certificateEnabled: boolean;
    expiryDate?: any;
    programMappingId?: string;
}

export interface TollgateLogic {
    trigger: 'completion' | 'score' | 'manual' | 'date';
    condition: '>=' | '==' | 'after';
    value: any;
    action: 'unlock_next' | 'notify_slack' | 'award_badge';
    failFeedback?: string;
}

export interface JourneyStage {
    name: string;
    items: { id: string, type: 'course' | 'module' }[];
    tollgate?: TollgateLogic;
}

export interface JourneyData {
    stages: JourneyStage[];
}

export interface AssessmentQuestion {
    id: string;
    type: 'multiple_choice' | 'short_answer' | 'case_study' | 'roleplay';
    question: string;
    options?: string[];
    correctAnswer?: any;
    feedback?: string;
}

export interface AssessmentData {
    passingScore: number;
    attempts: number;
    questionPool: AssessmentQuestion[];
    timeLimit?: number; // minutes
    randomize: boolean;
}

export interface EventData {
    dateTime: any;
    timezone: string;
    location: string;
    isVirtual: boolean;
    virtualLink?: string;
    capacity: number;
    speakerBio?: string;
    preWorkIds?: string[];
}

export type LearningItemType = 'module' | 'course' | 'journey' | 'assessment' | 'event';

export interface LearningItem {
    id: string;
    type: LearningItemType;
    metadata: ContentMetadata;
    data: ModuleData | CourseData | JourneyData | AssessmentData | EventData;
    source: 'lms' | 'authoring_tool';
    createdAt: any;
    updatedAt: any;
}

export const subscribeToContent = (callback: (items: LearningItem[]) => void) => {
    const lmsContentRef = collection(db, 'content');
    const authoringContentRef = collection(db, 'authoring_content');

    const qLms = query(lmsContentRef);
    const qAuth = query(authoringContentRef);

    let lmsItems: LearningItem[] = [];
    let authItems: LearningItem[] = [];

    const updateAll = () => {
        callback([...lmsItems, ...authItems].sort((a, b) => {
            const dateA = a.createdAt?.seconds || 0;
            const dateB = b.createdAt?.seconds || 0;
            return dateB - dateA;
        }));
    };

    const unsubLms = onSnapshot(qLms, (snapshot) => {
        lmsItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LearningItem));
        updateAll();
    });

    const unsubAuth = onSnapshot(qAuth, (snapshot) => {
        authItems = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            source: 'authoring_tool'
        } as LearningItem));
        updateAll();
    });

    return () => {
        unsubLms();
        unsubAuth();
    };
};

export const getLearnerProgress = (userId: string, callback: (progress: any) => void) => {
    const progressRef = doc(db, 'user_progress', userId);
    return onSnapshot(progressRef, (doc) => {
        if (doc.exists()) {
            callback(doc.data());
        } else {
            callback({});
        }
    });
};

export const createLearningItem = async (item: Partial<LearningItem>): Promise<string> => {
    const id = item.id || doc(collection(db, 'authoring_content')).id;
    const itemRef = doc(db, 'authoring_content', id);
    await setDoc(itemRef, {
        ...item,
        id,
        source: 'authoring_tool',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    });
    return id;
};

export const updateLearningItem = async (id: string, data: Partial<LearningItem>): Promise<void> => {
    const itemRef = doc(db, 'authoring_content', id);
    await updateDoc(itemRef, {
        ...data,
        updatedAt: serverTimestamp()
    });
};

export const deleteLearningItem = async (id: string): Promise<void> => {
    const itemRef = doc(db, 'authoring_content', id);
    await deleteDoc(itemRef);
};
