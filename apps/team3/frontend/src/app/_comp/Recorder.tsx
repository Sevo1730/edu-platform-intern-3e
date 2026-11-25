// 'use client';

// // Records audio via the AudioCaptureProvider — chunks stream into MeetingProvider
// // for live transcription, and the full blob is uploaded to Supabase on stop.

// import { Dot, Square } from 'lucide-react';
// import { usePermission } from '../context/PermissionProvider';
// import { useAudioCapture } from '../context/AudioCaptureProvider';

// export const Recorder = () => {
//   const { micPermission, requestMicPermission } = usePermission();
//   const { isRecording, startCapture, stopCapture } = useAudioCapture();

//   const handleStart = async () => {
//     if (micPermission !== 'granted') {
//       await requestMicPermission();
//       return;
//     }
//     await startCapture();
//   };

//   return (
//     <>
//       {isRecording ? (
//         <button
//           className="flex items-center px-5 py-1 rounded bg-red-500"
//           onClick={stopCapture}
//         >
//           <Square size={14} /> Stop
//         </button>
//       ) : (
//         <button
//           className="flex items-center px-5 py-1 rounded bg-slate-500"
//           onClick={handleStart}
//         >
//           <Dot /> Start
//         </button>
//       )}
//     </>
//   );
// };
