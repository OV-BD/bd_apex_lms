import { db, storage } from '../firebase';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export interface Asset {
    id: string;
    url: string;
    name: string;
    type: 'image' | 'video' | 'document';
    createdAt: any;
}

export const subscribeToAssets = (callback: (assets: Asset[]) => void) => {
    const assetsRef = collection(db, 'assets');
    const q = query(assetsRef);

    return onSnapshot(q, (snapshot) => {
        const assets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Asset));
        callback(assets.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds));
    });
};

export const uploadFile = async (file: File, path: string): Promise<string> => {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

export const addAsset = async (asset: Omit<Asset, 'id' | 'createdAt'>) => {
    const id = doc(collection(db, 'assets')).id;
    const assetRef = doc(db, 'assets', id);
    await setDoc(assetRef, {
        ...asset,
        id,
        createdAt: serverTimestamp()
    });
    return id;
};

export const deleteAsset = async (id: string) => {
    await deleteDoc(doc(db, 'assets', id));
};
