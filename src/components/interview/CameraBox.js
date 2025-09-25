// "ise client"

// import React, { useRef, useEffect } from 'react';
// import { Camera } from 'lucide-react';
// import { Card } from '@/components/ui/card';

// const CameraBox = () => {
//   const videoRef = useRef(null);

//   useEffect(() => {
//     const startCamera = async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }
//       } catch (error) {
//         console.error("Error accessing camera:", error);
//       }
//     };

//     startCamera();

//     return () => {
//       const stream = videoRef.current?.srcObject;
//       stream?.getTracks().forEach(track => track.stop());
//     };
//   }, []);

//   return (
//     <Card className="w-full h-[300px] bg-gray-900 rounded-lg overflow-hidden relative">
//       <video
//         ref={videoRef}
//         autoPlay
//         playsInline
//         className="w-full h-full object-cover"
//       />
//       <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
//         {!videoRef.current?.srcObject && (
//           <div className="text-center text-white">
//             <Camera className="w-8 h-8 mx-auto mb-2" />
//             <p>Camera feed loading...</p>
//           </div>
//         )}
//       </div>
//     </Card>
//   );
// };

// export default CameraBox;

// "use client"

// import React, { useRef, useEffect } from "react";
// import { Camera } from "lucide-react";
// import { Card } from "@/components/ui/card";

// const API_BASE_URL = "http://localhost:8000";

// const CameraBox = ({ sessionId, setBehaviorData }) => {
//   const videoRef = useRef(null);
//   const intervalRef = useRef(null);

//   useEffect(() => {
//     const startCamera = async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }
//       } catch (error) {
//         console.error("Error accessing camera:", error);
//       }
//     };

//     startCamera();

//     return () => {
//       const stream = videoRef.current?.srcObject;
//       stream?.getTracks().forEach(track => track.stop());
//       clearInterval(intervalRef.current);
//     };
//   }, []);

//   useEffect(() => {
//     if (sessionId) {
//       intervalRef.current = setInterval(() => {
//         sendSimulatedBehaviorData();
//       }, 5000);
//     }
//     return () => clearInterval(intervalRef.current);
//   }, [sessionId]);

//   const sendSimulatedBehaviorData = async () => {
//     const simulatedData = {
//       attention_score: Math.random() * 50 + 50, // 50-100%
//       stability_score: Math.random() * 50 + 50,
//       engagement_score: Math.random() * 50 + 50,
//       professionalism_score: Math.random() * 50 + 50,
//       face_detection_rate: Math.random() * 30 + 70, // Ensure high detection rate
//       total_frames: Math.floor(Math.random() * 100 + 100),
//       interview_compromised: false,
//       multiple_faces_detected: false,
//       interview_status: "ACTIVE"
//     };

//     try {
//       const res = await fetch(`${API_BASE_URL}/interview/analyze-behavior`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(simulatedData)
//       });
//       const data = await res.json();

//       if (data?.success) {
//         setBehaviorData(simulatedData);
//       }
//     } catch (error) {
//       console.error("Error sending behavior data:", error);
//     }
//   };

//   return (
//     <Card className="w-full h-[300px] bg-gray-900 rounded-lg overflow-hidden relative">
//       <video
//         ref={videoRef}
//         autoPlay
//         playsInline
//         className="w-full h-full object-cover"
//       />
//       <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
//         {!videoRef.current?.srcObject && (
//           <div className="text-center text-white">
//             <Camera className="w-8 h-8 mx-auto mb-2" />
//             <p>Camera feed loading...</p>
//           </div>
//         )}
//       </div>
//     </Card>
//   );
// };

// export default CameraBox;


'use client';

import React, { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Camera as LucideCamera } from 'lucide-react';
import { analyzeBehavior } from '@/actions/interviewActions';

const CameraBox = ({ setBehaviorData }) => {
  const videoRef = useRef(null);
  const behaviorInterval = useRef(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        startSimulatedBehaviorUpdates();
      } catch (error) {
        console.error('Error starting camera:', error);
      }
    };

    startCamera();

    return () => {
      const stream = videoRef.current?.srcObject;
      stream?.getTracks().forEach((track) => track.stop());
      clearInterval(behaviorInterval.current);
    };
  }, []);

  const startSimulatedBehaviorUpdates = () => {
    behaviorInterval.current = setInterval(async () => {
      const simulatedBehaviorData = {
        attention_score: 80,
        stability_score: 85,
        engagement_score: 90,
        professionalism_score: 88,
        face_detection_rate: 100,
        total_frames: 200,
        interview_compromised: false,
        multiple_faces_detected: false,
        interview_status: 'ACTIVE',
      };

      await analyzeBehavior(simulatedBehaviorData);
      setBehaviorData(simulatedBehaviorData);
    }, 1000); // Send behavior data every second
  };

  return (
    <Card className="w-full h-[300px] bg-gray-900 rounded-lg overflow-hidden relative">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
        {!videoRef.current?.srcObject && (
          <div className="text-center text-white">
            <LucideCamera className="w-8 h-8 mx-auto mb-2" />
            <p>Camera feed loading...</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default CameraBox;

