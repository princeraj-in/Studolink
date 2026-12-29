import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  GraduationCap,
  ShieldCheck,
  CheckCircle,
  Clock,
  Camera,
  LinkSimple,
  Trash,
  Lock,
  ArrowsClockwise,
  Check,
} from '@phosphor-icons/react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { doc, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { toast } from 'sonner';
import { StudentVerificationData } from '../../types';

interface StudentVerificationModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

const inputClasses =
  'w-full px-3.5 py-2.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-transparent text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] text-xs focus:outline-none focus:bg-white dark:focus:bg-[#151921] focus:ring-2 focus:ring-[#0F766E]/20 dark:focus:ring-[#2DD4BF]/25 focus:border-[#0F766E]/40 dark:focus:border-[#2DD4BF]/40 transition-all';

export const StudentVerificationModal: React.FC<StudentVerificationModalProps> = ({ onClose, onSuccess }) => {
  const { currentUser, userProfile, updateLocalProfile } = useAuth();
  const { language } = useLanguage();

  const [coachingOrCollege, setCoachingOrCollege] = useState(
    userProfile?.studentVerificationData?.collegeOrCoaching || ''
  );
  const [rollNumber, setRollNumber] = useState(
    userProfile?.studentVerificationData?.rollOrIdNumber || ''
  );
  const [targetExam, setTargetExam] = useState(
    userProfile?.studentVerificationData?.courseOrExam || 'NEET'
  );

  const initialIsLiveCamera = userProfile?.studentVerificationData?.isLiveCameraCaptured;
  const initialIdProof = userProfile?.studentVerificationData?.idProofUrl || '';

  const [capturedPhoto, setCapturedPhoto] = useState<string>(
    initialIsLiveCamera || initialIdProof.startsWith('data:image') ? initialIdProof : ''
  );
  const [externalUrl, setExternalUrl] = useState<string>(
    !initialIsLiveCamera && !initialIdProof.startsWith('data:image') ? initialIdProof : ''
  );

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraInitializing, setIsCameraInitializing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const existingStatus = userProfile?.studentVerificationStatus;
  const isAlreadyVerified = userProfile?.isStudentVerified || existingStatus === 'verified';
  const isPending = existingStatus === 'pending';

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsCameraInitializing(false);
  };

  useEffect(() => {
    if (!currentUser) return;
    let isMounted = true;
    const fetchPrivateVerification = async () => {
      try {
        const privateRef = doc(db, 'users', currentUser.uid, 'private', 'verification');
        const snap = await getDoc(privateRef);
        if (snap.exists() && isMounted) {
          const data = snap.data() as StudentVerificationData;
          if (data.collegeOrCoaching) setCoachingOrCollege(data.collegeOrCoaching);
          if (data.rollOrIdNumber) setRollNumber(data.rollOrIdNumber);
          if (data.courseOrExam) setTargetExam(data.courseOrExam);
          if (data.idProofUrl) {
            if (data.isLiveCameraCaptured || data.idProofUrl.startsWith('data:image')) {
              setCapturedPhoto(data.idProofUrl);
              setExternalUrl('');
            } else {
              setExternalUrl(data.idProofUrl);
              setCapturedPhoto('');
            }
          }
        }
      } catch (err) {
        console.warn('Could not read private verification doc:', err);
      }
    };
    fetchPrivateVerification();
    return () => {
      isMounted = false;
      stopCameraStream();
    };
  }, [currentUser]);

  const handleStartCamera = async () => {
    if (externalUrl.trim()) return;
    setIsCameraInitializing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      mediaStreamRef.current = stream;
      setIsCameraActive(true);
      setIsCameraInitializing(false);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((err) => console.warn('Video play warning:', err));
        }
      }, 100);
    } catch (err: any) {
      console.warn('getUserMedia failed, falling back to native device camera capture:', err);
      stopCameraStream();
      if (nativeCameraInputRef.current) {
        nativeCameraInputRef.current.click();
      } else {
        toast.error(
          language === 'hi'
            ? 'कैमरा खोलने में असमर्थ। कृपया ब्राउज़र में कैमरा अनुमति दें।'
            : 'Could not access camera. Please allow camera permissions in browser settings.'
        );
      }
    }
  };

  const handleSnapPhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      toast.error(language === 'hi' ? 'कैमरा शुरू हो रहा है, कृपया एक सेकंड प्रतीक्षा करें...' : 'Camera starting, please wait a second...');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedPhoto(compressedDataUrl);
        setExternalUrl('');
        stopCameraStream();
        toast.success(
          language === 'hi'
            ? 'आईडी कार्ड की लाइव फोटो कैप्चर हो गई!'
            : 'Live ID card photo captured!'
        );
      }
    } catch (err) {
      console.error('Snapshot capture error:', err);
      toast.error('Failed to capture snapshot');
    }
  };

  const handleNativeCameraFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setCapturedPhoto(compressed);
        } else {
          setCapturedPhoto(readerEvent.target?.result as string);
        }
        setExternalUrl('');
        toast.success(
          language === 'hi'
            ? 'कैमरा फोटो सफलतापूर्वक ली गई!'
            : 'Camera photo clicked and attached!'
        );
      };
      img.src = readerEvent.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleClearPhoto = () => {
    setCapturedPhoto('');
    if (nativeCameraInputRef.current) {
      nativeCameraInputRef.current.value = '';
    }
    stopCameraStream();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please login first');
      return;
    }
    if (!coachingOrCollege.trim()) {
      toast.error(language === 'hi' ? 'कृपया कोचिंग या कॉलेज का नाम भरें।' : 'Please enter coaching or college name.');
      return;
    }
    if (!rollNumber.trim()) {
      toast.error(language === 'hi' ? 'कृपया रोल नंबर या स्टूडेंट आईडी भरें।' : 'Please enter your roll number or student ID.');
      return;
    }

    const finalProofUrl = capturedPhoto || externalUrl.trim();
    if (!finalProofUrl) {
      toast.error(
        language === 'hi'
          ? 'अनिवार्य (*): कृपया कैमरे से फोटो खींचें या URL लिंक दर्ज करें।'
          : 'Mandatory (*): Please click a live photo with camera or enter a URL.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const fullVerificationPayload: StudentVerificationData = {
        collegeOrCoaching: coachingOrCollege.trim(),
        rollOrIdNumber: rollNumber.trim(),
        courseOrExam: targetExam.trim(),
        idProofUrl: finalProofUrl,
        isLiveCameraCaptured: !!capturedPhoto,
        submittedAt: Date.now(),
      };

      const privateVerificationRef = doc(db, 'users', currentUser.uid, 'private', 'verification');
      await setDoc(privateVerificationRef, fullVerificationPayload);

      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, {
        studentVerificationStatus: 'pending',
        updatedAt: Date.now(),
      });

      updateLocalProfile({
        studentVerificationStatus: 'pending',
        studentVerificationData: fullVerificationPayload,
      });

      toast.success(
        language === 'hi'
          ? 'सत्यापन अनुरोध सफलतापूर्वक सबमिट हो गया! मॉडरेटर 12-24 घंटे में समीक्षा करेंगे।'
          : 'Verification request submitted! Our community moderators verify within 12-24 hours.'
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error submitting student verification:', err);
      toast.error('Failed to submit verification request: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isUrlEntered = externalUrl.trim().length > 0;
  const isPhotoCaptured = capturedPhoto.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 dark:bg-black/75 backdrop-blur-sm">
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#232933] p-5 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => {
            stopCameraStream();
            onClose();
          }}
          aria-label="Close modal"
          className="absolute right-4 top-4 w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
        >
          <X weight="bold" className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div className="w-11 h-11 rounded-2xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
            <GraduationCap weight="duotone" className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              {language === 'hi' ? 'सत्यापित छात्र बैज प्राप्त करें' : 'Get Verified Student Badge'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
              {language === 'hi'
                ? 'कोचिंग या कॉलेज आईडी सत्यापित करवाकर समुदाय में विश्वसनीयता पाएं।'
                : 'Free trust badge for exam aspirants & college students.'}
            </p>
          </div>
        </div>

        {isAlreadyVerified ? (
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 flex items-center gap-3">
            <CheckCircle weight="duotone" className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                {language === 'hi' ? 'आप पहले से सत्यापित छात्र हैं!' : 'You are a Verified Student'}
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Your badge appears on your profile, roommate card, and marketplace listings.
              </p>
            </div>
          </div>
        ) : isPending ? (
          <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 flex items-center gap-3">
            <Clock weight="duotone" className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                {language === 'hi' ? 'सत्यापन प्रक्रियाधीन है' : 'Verification Under Review'}
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Submitted on{' '}
                {userProfile?.studentVerificationData?.submittedAt
                  ? new Date(userProfile.studentVerificationData.submittedAt).toLocaleDateString()
                  : 'recently'}
                . Reviewed within 12–24 hours.
              </p>
            </div>
          </div>
        ) : null}

        <div className="p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]/60 text-xs flex items-start gap-2.5">
          <ShieldCheck weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              {language === 'hi' ? 'असली आईडी कार्ड नीति' : 'Anti-Fake Verification Policy'}
            </p>
            <p className="text-[11px] text-[#475569] dark:text-[#9CA3AF]">
              {language === 'hi'
                ? 'गैलरी अपलोड बंद है। केवल असली कार्ड की लाइव कैमरा फोटो या वेरीफाइड ड्राइव लिंक स्वीकार्य है।'
                : 'Gallery upload is disabled. Take a live photo of your physical ID card or provide a Drive URL.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF]">
              {language === 'hi' ? 'कोचिंग संस्थान या कॉलेज का नाम' : 'Coaching Institute or College Name'} *
            </label>
            <input
              type="text"
              required
              value={coachingOrCollege}
              onChange={(e) => setCoachingOrCollege(e.target.value)}
              placeholder="e.g. Allen Career Institute, PW Vidyapeeth, DU"
              className={inputClasses}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF]">
                {language === 'hi' ? 'रोल नंबर / स्टूडेंट आईडी' : 'Roll No. / Student ID'} *
              </label>
              <input
                type="text"
                required
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g. 24018274 or ALLEN-892"
                className={inputClasses}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF]">
                {language === 'hi' ? 'टारगेट परीक्षा या कोर्स' : 'Target Exam or Course'} *
              </label>
              <select
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className={inputClasses}
              >
                <option value="NEET">NEET-UG Medical</option>
                <option value="JEE">JEE Main / Advanced</option>
                <option value="UPSC">UPSC Civil Services</option>
                <option value="SSC / Railway">SSC / Railway Exams</option>
                <option value="CUET / College">CUET / University College</option>
                <option value="CA / CS">CA / CS / Commerce</option>
                <option value="Other Aspirant">Other Competitive Exam</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 p-4 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]/60">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                <ShieldCheck weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                {language === 'hi' ? 'आईडी प्रूफ सत्यापन *' : 'ID Proof Verification *'}
              </span>
              <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] font-medium">
                {language === 'hi' ? 'कोई एक चुनें' : 'Choose one option'}
              </span>
            </div>

            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={nativeCameraInputRef}
              onChange={handleNativeCameraFile}
              className="hidden"
            />

            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isUrlEntered
                  ? 'bg-[#F1F5F9]/60 dark:bg-[#151921]/40 border-transparent opacity-60'
                  : isPhotoCaptured
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-900/60'
                  : 'bg-white dark:bg-[#151921] border-[#E5E7EB]/80 dark:border-[#232933]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                  <Camera weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  {language === 'hi' ? 'विकल्प 1: लाइव कैमरा फोटो' : 'Option 1: Live Camera Photo'}
                </span>
                {isUrlEntered ? (
                  <span className="text-[10px] text-[#64748B] flex items-center gap-1">
                    <Lock weight="duotone" className="w-3 h-3" /> Disabled
                  </span>
                ) : isPhotoCaptured ? (
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <Check weight="bold" className="w-3 h-3" /> Attached
                  </span>
                ) : null}
              </div>

              {isUrlEntered ? (
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                  {language === 'hi'
                    ? 'URL दर्ज है। कैमरा इस्तेमाल करने के लिए URL बॉक्स खाली करें।'
                    : 'Clear the URL field below to use live camera instead.'}
                </p>
              ) : isPhotoCaptured ? (
                <div className="flex items-center gap-3 bg-white dark:bg-[#151921] p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60">
                  <img
                    src={capturedPhoto}
                    alt="Captured ID"
                    className="w-14 h-14 object-cover rounded-xl border border-[#E5E7EB] dark:border-[#232933] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle weight="duotone" className="w-3.5 h-3.5" />
                      {language === 'hi' ? 'फोटो सुरक्षित' : 'Snapshot Ready'}
                    </span>
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="text-[11px] text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-medium flex items-center gap-1 mt-1 cursor-pointer"
                    >
                      <ArrowsClockwise weight="bold" className="w-3 h-3" />
                      {language === 'hi' ? 'दोबारा खींचें' : 'Retake'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <Trash weight="duotone" className="w-4 h-4" />
                  </button>
                </div>
              ) : isCameraActive ? (
                <div className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border-2 border-[#0F766E] dark:border-[#2DD4BF] flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <div className="absolute inset-4 border-2 border-dashed border-white/70 rounded-xl pointer-events-none flex items-end justify-center p-2">
                      <span className="text-[10px] bg-black/70 px-2.5 py-0.5 rounded-full text-white">
                        {language === 'hi' ? 'आईडी कार्ड को बॉक्स में रखें' : 'Place ID card inside frame'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSnapPhoto}
                      className="flex-1 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Camera weight="duotone" className="w-4 h-4" />
                      <span>{language === 'hi' ? 'फोटो खींचें' : 'Snap Photo'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCameraStream}
                      className="py-2.5 px-4 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] font-medium text-xs cursor-pointer"
                    >
                      {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    disabled={isCameraInitializing}
                    className="w-full py-3.5 px-4 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 bg-[#F8F9FB] dark:bg-[#1C222D]/60 hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-all flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#151921] shadow-xs text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                      {isCameraInitializing ? (
                        <ArrowsClockwise weight="bold" className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera weight="duotone" className="w-4 h-4" />
                      )}
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] block">
                        {language === 'hi' ? 'कैमरा खोलें और फोटो खींचें' : 'Open Camera to Snap ID Card'}
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                        {language === 'hi' ? 'केवल लाइव कैमरा क्लिक' : 'Direct live camera only'}
                      </span>
                    </div>
                  </button>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => nativeCameraInputRef.current?.click()}
                      className="text-[11px] text-[#0F766E] dark:text-[#2DD4BF] hover:underline cursor-pointer"
                    >
                      {language === 'hi' ? 'डिवाइस का डिफॉल्ट कैमरा खोलें' : 'Launch device camera'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative flex py-0.5 items-center">
              <div className="flex-grow border-t border-[#E5E7EB]/80 dark:border-[#232933]" />
              <span className="mx-3 text-[10px] uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF] font-semibold">
                {language === 'hi' ? 'या' : 'OR'}
              </span>
              <div className="flex-grow border-t border-[#E5E7EB]/80 dark:border-[#232933]" />
            </div>

            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isPhotoCaptured
                  ? 'bg-[#F1F5F9]/60 dark:bg-[#151921]/40 border-transparent opacity-60'
                  : 'bg-white dark:bg-[#151921] border-[#E5E7EB]/80 dark:border-[#232933]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                  <LinkSimple weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  {language === 'hi' ? 'विकल्प 2: ड्राइव / फोटो URL लिंक' : 'Option 2: Photo / Drive URL'}
                </span>
                {isPhotoCaptured && (
                  <span className="text-[10px] text-[#64748B] flex items-center gap-1">
                    <Lock weight="duotone" className="w-3 h-3" /> Disabled
                  </span>
                )}
              </div>

              {isPhotoCaptured ? (
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                  {language === 'hi'
                    ? 'फोटो ली जा चुकी है। URL डालने के लिए फोटो हटाएं।'
                    : 'Remove the captured photo above to use a URL instead.'}
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <input
                      type="url"
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://... (Google Drive public link)"
                      className={`${inputClasses} pr-9`}
                    />
                    {isUrlEntered && (
                      <button
                        type="button"
                        onClick={() => setExternalUrl('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-red-500 p-1 cursor-pointer"
                      >
                        <X weight="bold" className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                    {language === 'hi'
                      ? 'Google Drive लिंक का एक्सेस "Anyone with the link" रखें।'
                      : 'Ensure Drive links are set to "Anyone with the link".'}
                  </p>
                  {isUrlEntered && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-[#E5E7EB]/80 dark:border-[#232933] max-h-28 bg-[#F8F9FB] dark:bg-[#1C222D] p-2 flex items-center justify-center">
                      <img
                        src={externalUrl}
                        alt="URL Preview"
                        className="max-h-24 object-contain rounded"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1.5">
            <Lock weight="duotone" className="w-3.5 h-3.5 shrink-0" />
            <span>Your student ID details are stored privately and used only for verification.</span>
          </p>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                onClose();
              }}
              className="w-1/3 py-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isCameraActive}
              className="w-2/3 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck weight="duotone" className="w-4 h-4" />
              <span>
                {isSubmitting ? 'Submitting...' : isPending ? 'Update Request' : 'Submit for Verification'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
