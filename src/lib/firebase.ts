import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { CampaignBrief } from '../types/campaign';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleAuthProvider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function clampString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = clampString(user.displayName || 'Portfolio Author', 120);
    const email = clampString(user.email || '', 254);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email,
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface SavedBriefRecord {
  docId: string;
  brief: CampaignBrief;
  updatedAtLabel: string;
}

function buildBriefPayload(userId: string, brief: CampaignBrief) {
  return {
    ownerId: userId,
    presetKey: brief.presetKey,
    authorName: clampString(brief.authorName, 120),
    submissionDate: clampString(brief.submissionDate, 40),
    brandName: clampString(brief.brandName, 120),
    productCategory: clampString(brief.productCategory, 200),
    campaignTitle: clampString(brief.campaignTitle, 200),
    bigIdea: clampString(brief.bigIdea, 5000),
    emotionalTension: clampString(brief.emotionalTension, 4000),
    campaignFormat: clampString(brief.campaignFormat, 240),
    archetype: clampString(brief.archetype, 40),
    brandEssence: clampString(brief.brandEssence, 500),
    toneSummary: clampString(brief.toneSummary, 3000),
    framework: brief.framework,
    mediaChannels: brief.mediaChannels.slice(0, 20).map((s) => clampString(s, 120)),
    campaignTags: (brief.campaignTags || []).slice(0, 30).map((s) => clampString(s, 64)),
    brandValues: brief.brandValues.slice(0, 20).map((s) => clampString(s, 400)),
    usps: brief.usps.slice(0, 20).map((s) => clampString(s, 400)),
    keyMessages: brief.keyMessages.slice(0, 20).map((s) => clampString(s, 400)),
    weSoundLike: brief.weSoundLike.slice(0, 20).map((s) => clampString(s, 300)),
    weNeverSoundLike: brief.weNeverSoundLike.slice(0, 20).map((s) => clampString(s, 300)),
    palette: brief.palette,
    targetAudience: {
      demographics: clampString(brief.targetAudience.demographics, 1500),
      psychographics: clampString(brief.targetAudience.psychographics, 1500),
      unspokenDesire: clampString(brief.targetAudience.unspokenDesire, 1500),
    },
    narrative: {
      beginning: clampString(brief.narrative.beginning, 6000),
      middle: clampString(brief.narrative.middle, 6000),
      end: clampString(brief.narrative.end, 6000),
      brandPersonalityThread: clampString(brief.narrative.brandPersonalityThread, 3000),
    },
    copyPieces: {
      filmScript: clampString(brief.copyPieces.filmScript, 10000),
      printManifesto: clampString(brief.copyPieces.printManifesto, 10000),
      oohSeries: clampString(brief.copyPieces.oohSeries, 6000),
    },
    brainstormNotes: brief.brainstormNotes.slice(0, 60),
    voiceAxes: brief.voiceAxes.slice(0, 8),
    emotionalArc: brief.emotionalArc.slice(0, 8),
    characters: brief.characters.slice(0, 20),
    taglines: brief.taglines.slice(0, 30),
    alignmentMatrix: brief.alignmentMatrix.slice(0, 10),
    revisionChecklist: brief.revisionChecklist.slice(0, 25),
    worklog: brief.worklog.slice(0, 15),
  };
}

export async function saveBriefToCloud(
  user: User,
  brief: CampaignBrief,
  existingDocId?: string
): Promise<string> {
  await ensureUserProfile(user);
  const docId = sanitizeId(existingDocId || `brief-${Date.now()}`);
  const path = `users/${user.uid}/briefs/${docId}`;
  const ref = doc(db, 'users', user.uid, 'briefs', docId);
  const payload = buildBriefPayload(user.uid, brief);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const { ownerId: _ignored, ...updatableFields } = payload;
      await updateDoc(ref, {
        ...updatableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserBriefs(user: User): Promise<SavedBriefRecord[]> {
  const path = `users/${user.uid}/briefs`;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'briefs'),
      where('ownerId', '==', user.uid)
    );
    const snap = await getDocs(q);
    const sortedDocs = [...snap.docs].sort((a, b) => {
      const ta = a.data().updatedAt?.toMillis ? a.data().updatedAt.toMillis() : 0;
      const tb = b.data().updatedAt?.toMillis ? b.data().updatedAt.toMillis() : 0;
      return tb - ta;
    });
    return sortedDocs.map((d) => {
      const data = d.data();
      const ts = data.updatedAt?.toDate ? data.updatedAt.toDate() : null;
      return {
        docId: d.id,
        updatedAtLabel: ts
          ? ts.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
          : 'Just now',
        brief: {
          id: d.id,
          presetKey: data.presetKey || 'blank',
          authorName: data.authorName || '',
          submissionDate: data.submissionDate || '',
          palette: data.palette || {
            canvas: '#F0F0EC',
            surface: '#DFDFD9',
            ink: '#141413',
            accent: '#2563EB',
            secondary: '#61615B',
          },
          brandName: data.brandName || '',
          productCategory: data.productCategory || '',
          campaignTitle: data.campaignTitle || '',
          bigIdea: data.bigIdea || '',
          emotionalTension: data.emotionalTension || '',
          campaignFormat: data.campaignFormat || '',
          mediaChannels: Array.isArray(data.mediaChannels) ? data.mediaChannels : [],
          campaignTags: Array.isArray(data.campaignTags) ? data.campaignTags : [],
          brainstormNotes: Array.isArray(data.brainstormNotes) ? data.brainstormNotes : [],
          archetype: data.archetype || 'The Creator',
          brandEssence: data.brandEssence || '',
          brandValues: Array.isArray(data.brandValues) ? data.brandValues : [],
          usps: Array.isArray(data.usps) ? data.usps : [],
          keyMessages: Array.isArray(data.keyMessages) ? data.keyMessages : [],
          targetAudience: data.targetAudience || {
            demographics: '',
            psychographics: '',
            unspokenDesire: '',
          },
          toneSummary: data.toneSummary || '',
          voiceAxes: Array.isArray(data.voiceAxes) ? data.voiceAxes : [],
          weSoundLike: Array.isArray(data.weSoundLike) ? data.weSoundLike : [],
          weNeverSoundLike: Array.isArray(data.weNeverSoundLike) ? data.weNeverSoundLike : [],
          framework: data.framework || 'three-act',
          narrative: data.narrative || {
            beginning: '',
            middle: '',
            end: '',
            brandPersonalityThread: '',
          },
          emotionalArc: Array.isArray(data.emotionalArc) ? data.emotionalArc : [],
          characters: Array.isArray(data.characters) ? data.characters : [],
          taglines: Array.isArray(data.taglines) ? data.taglines : [],
          copyPieces: data.copyPieces || {
            filmScript: '',
            printManifesto: '',
            oohSeries: '',
          },
          alignmentMatrix: Array.isArray(data.alignmentMatrix) ? data.alignmentMatrix : [],
          revisionChecklist: Array.isArray(data.revisionChecklist) ? data.revisionChecklist : [],
          worklog: Array.isArray(data.worklog) ? data.worklog : [],
        },
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteUserBrief(user: User, docId: string): Promise<void> {
  const safeId = sanitizeId(docId);
  const path = `users/${user.uid}/briefs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'briefs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface SavedResearchRecord {
  docId: string;
  query: string;
  mode: 'deep-research' | 'grounded-search';
  reportText: string;
  sources: Array<{ title: string; uri: string }>;
  createdAtLabel: string;
}

export async function saveResearchReportToCloud(
  user: User,
  payload: {
    query: string;
    mode: 'deep-research' | 'grounded-search';
    interactionId: string;
    reportText: string;
    sources: Array<{ title: string; uri: string }>;
  }
): Promise<string> {
  await ensureUserProfile(user);
  const docId = sanitizeId(`research-${Date.now()}`);
  const path = `users/${user.uid}/researchReports/${docId}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'researchReports', docId), {
      ownerId: user.uid,
      query: clampString(payload.query, 1000),
      mode: payload.mode,
      interactionId: clampString(payload.interactionId || 'grounded', 200),
      status: 'completed',
      reportText: clampString(payload.reportText, 80000),
      sources: payload.sources.slice(0, 50).map((s) => ({
        title: clampString(s.title, 240),
        uri: clampString(s.uri, 1000),
      })),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listUserResearchReports(user: User): Promise<SavedResearchRecord[]> {
  const path = `users/${user.uid}/researchReports`;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'researchReports'),
      where('ownerId', '==', user.uid)
    );
    const snap = await getDocs(q);
    const sortedDocs = [...snap.docs].sort((a, b) => {
      const ta = a.data().createdAt?.toMillis ? a.data().createdAt.toMillis() : 0;
      const tb = b.data().createdAt?.toMillis ? b.data().createdAt.toMillis() : 0;
      return tb - ta;
    });
    return sortedDocs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
      return {
        docId: d.id,
        query: data.query || '',
        mode: data.mode === 'deep-research' ? 'deep-research' : 'grounded-search',
        reportText: data.reportText || '',
        sources: Array.isArray(data.sources) ? data.sources : [],
        createdAtLabel: ts
          ? ts.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
          : 'Just now',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDocumentAnalysisToCloud(
  user: User,
  payload: {
    fileName: string;
    mimeType: string;
    question: string;
    summary: string;
    answer: string;
    keyTakeaways: string[];
  }
): Promise<string> {
  await ensureUserProfile(user);
  const docId = sanitizeId(`analysis-${Date.now()}`);
  const path = `users/${user.uid}/documentAnalyses/${docId}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'documentAnalyses', docId), {
      ownerId: user.uid,
      fileName: clampString(payload.fileName, 255),
      mimeType: clampString(payload.mimeType, 160),
      question: clampString(payload.question, 1000),
      summary: clampString(payload.summary, 40000),
      answer: clampString(payload.answer, 40000),
      keyTakeaways: payload.keyTakeaways.slice(0, 20).map((k) => clampString(k, 500)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
