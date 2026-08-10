'use client';
import { useEffect, useRef, useState } from "react";

function Incode({ session, baseUrl }:UserConsentPropTypes) {
    const containerRef = useRef<HTMLDivElement>(null);
    const captureHandleRef = useRef<{ close: () => void } | null>(null);
    const [isOnboardingFinished, setIsOnboardingFinished] = useState(false);

    useEffect(() => {
        if (!window.OnBoarding || !session?.token || !containerRef.current) {
          return;
        }

        setIsOnboardingFinished(false);

        const incode = window.OnBoarding.create({
            apiURL: baseUrl
        });

        function captureId() {
            captureHandleRef.current?.close();
            captureHandleRef.current = incode.renderCaptureId(containerRef.current!, {
              session: session,
              onSuccess: processId,
              onError: console.log
            });
        }

        function processId() {
          return incode.processId({ token: session.token })
            .then(() => {
              captureSelfie();
            })
            .catch((error: any) => {
              console.log(error);
            });
        }

        function captureSelfie() {
          incode.renderCaptureFace(containerRef.current, {
              session: session,
              onSuccess: processFace,
              onError: console.log
            });
        }

        function processFace() {
          return incode.processFace(session)
            .then(() => {
              finishOnboarding();
            })
            .catch((error: any) => {
              console.log(error);
            });
        }
        
        function finishOnboarding() {
          setIsOnboardingFinished(true);
          incode
            .getFinishStatus(null, { token: session.token })
            .then((response: any) => {
              console.log(response);
            })
            .catch((error: any) => {
              console.log(error);
            });
        }

        function saveDeviceData() {
          incode.sendGeolocation({ token: session.token });
          incode.sendFingerprint({ token: session.token });
          captureId();
        }
        
        saveDeviceData();

        return () => {
          captureHandleRef.current?.close();
          captureHandleRef.current = null;
          if (containerRef.current) {
            containerRef.current.innerHTML = "";
          }
        };

    }, [session, baseUrl]);
    
    return <>
        {!session && (
          <p>Starting session...</p>
        )}
        <div ref={containerRef} className="incode-sdk-surface"></div>
        {isOnboardingFinished && <p>Onboarding Finished.</p>}
    </>;
}

type UserConsentPropTypes = {
    session: SessionType;
    baseUrl: string;
}

type SessionType = {
  token?: string,
  interviewId?: string,
  uuid?: string
};

declare global {
  interface Window {
    OnBoarding?: {
      create: (options: { apiURL: string }) => any;
    };
  }
}

export { Incode };
export type { SessionType };
