"use client";

import { db, storage } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { validatePhotos } from "@/ai/flows/validate-photos-with-gen-ai";

interface SubmitChallengeProps {
  frontPhotoDataUri: string;
  sidePhotoDataUri: string;
  backPhotoDataUri: string;
  whatsAppNumber: string;
  uid: string;
  userAgent: string;
}

export async function submitChallenge(props: SubmitChallengeProps) {
  const { 
    frontPhotoDataUri, 
    sidePhotoDataUri, 
    backPhotoDataUri, 
    whatsAppNumber, 
    uid, 
    userAgent 
  } = props;

  // 1. Validate with GenAI
  const validationResult = await validatePhotos({
    frontPhotoDataUri,
    sidePhotoDataUri,
    backPhotoDataUri,
    whatsAppNumber,
    userAgent,
  });

  if (!validationResult.isValid) {
    throw new Error(validationResult.reason || "As fotos enviadas são inválidas.");
  }

  // 2. Upload images to Firebase Storage
  const client_ts = new Date().toISOString();
  const timestamp = Date.now();
  const date = new Date(timestamp);
  const [year, month, day] = [date.getFullYear(), date.getMonth() + 1, date.getDate()];

  const uploadPhoto = async (dataUri: string, angle: 'frente' | 'lado' | 'costas') => {
    const filePath = `submissions/${year}/${month}/${day}/${uid}/${timestamp}-${angle}.png`;
    const storageRef = ref(storage, filePath);
    
    await uploadString(storageRef, dataUri, 'data_url', {
        customMetadata: {
            phone: whatsAppNumber,
            angle: angle,
            client_ts: client_ts,
            user_agent: userAgent,
        }
    });

    return getDownloadURL(storageRef);
  };

  try {
    const [frontUrl, sideUrl, backUrl] = await Promise.all([
      uploadPhoto(frontPhotoDataUri, 'frente'),
      uploadPhoto(sidePhotoDataUri, 'lado'),
      uploadPhoto(backPhotoDataUri, 'costas'),
    ]);
    
    // In a real implementation we would store the path, not the URL.
    // For simplicity of the dashboard, we store the URL.
    const photoPaths = {
        frente: frontUrl,
        lado: sideUrl,
        costas: backUrl,
    }

    // 3. Create document in Firestore
    const submissionRef = doc(db, "submissions", `${uid}-${timestamp}`);

    await setDoc(submissionRef, {
      phone: whatsAppNumber,
      angles: photoPaths,
      client_ts: client_ts,
      server_ts: serverTimestamp(),
      user_agent: userAgent,
      uid: uid,
      status: "received",
    });

  } catch (error: any) {
    console.error("Submission failed:", error);
    throw new Error("Falha ao enviar os arquivos. Tente novamente.");
  }
}
