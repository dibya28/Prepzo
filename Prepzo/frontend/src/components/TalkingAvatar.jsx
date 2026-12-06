
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { TalkingAvatarView } from "@interviewflowai/talking-avatar/react";

const TalkingAvatar = forwardRef(function TalkingAvatar(
  { status = "listening" },
  ref
) {
  const avatarRef = useRef(null);
  const [error, setError] = useState("");

  useImperativeHandle(ref, () => ({
    speak: async (audio) => {
      if (!avatarRef.current) {
        throw new Error("The 3D avatar is not ready.");
      }

      return avatarRef.current.speak(audio);
    },

    stopSpeaking: () => {
      avatarRef.current?.stopSpeaking();
    },

    setStatus: (nextStatus) => {
      avatarRef.current?.setStatus(nextStatus);
    },
  }));

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-black">
      <TalkingAvatarView
        ref={avatarRef}
        status={status}
        className="h-full w-full"
        onError={(err) => {
          console.error("Talking Avatar Error:", err);
          setError("Unable to load the 3D avatar.");
        }}
      />

      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-0 right-0 text-center">
        <span className="rounded-full border border-white/10 bg-black/40 px-4 py-2 text-xs text-slate-300 backdrop-blur-md">
          AI Interviewer · {status}
        </span>
      </div>
    </div>
  );
});

export default TalkingAvatar;
