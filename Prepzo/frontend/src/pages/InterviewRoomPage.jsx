import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Volume2,
  VolumeX,
  MessageSquare,
  Clock3,
  Sparkles,
  Captions,
} from "lucide-react";

import { apiRequest } from "../services/api";
import AIOrb from "../components/AIOrb";

export default function InterviewRoomPage() {
  const [muted, setMuted] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [answer, setAnswer] = useState("");
  const [messages, setMessages] = useState([]);
  const [ended, setEnded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Gemini AI question states
  const [aiQuestion, setAiQuestion] = useState("");
  const [questionLoading, setQuestionLoading] = useState(true);
  const [questionError, setQuestionError] = useState("");

  // AI evaluation and interview action states
  const [evaluationHistory, setEvaluationHistory] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  // Deepgram live transcription states
  const [micLoading, setMicLoading] = useState(false);
  const [micError, setMicError] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const deepgramSocketRef = useRef(null);

  const setup = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("prepzo_interview_setup") || "{}"
      );
    } catch {
      return {};
    }
  })();

  // All interview scores use a 0-10 scale.
  // Keep decimal scores intact.
  const formatScore = (value) => {
    const numeric = Number(value);

    if (!Number.isFinite(numeric)) return null;

    const safeScore = Math.min(10, Math.max(0, numeric));

    return Number(safeScore.toFixed(1)).toString();
  };

  const averageScore = evaluationHistory.length
    ? Number(
        (
          evaluationHistory.reduce(
            (total, item) =>
              total + (Number(item.overallScore) || 0),
            0
          ) / evaluationHistory.length
        ).toFixed(1)
      )
    : null;

  function buildFinalReportSpeech() {
    if (!evaluationHistory.length) {
      return "Your interview has ended. No answers were evaluated, so there is no score to report.";
    }

    const parts = [
      `Your interview has ended. You completed ${evaluationHistory.length} evaluated answers.`,
      `Your average overall score is ${formatScore(averageScore)} out of 10.`,
    ];

    evaluationHistory.forEach((item, index) => {
      parts.push(`Question ${index + 1}.`);

      parts.push(
        `Overall score: ${formatScore(item.overallScore) ?? "not available"} out of 10.`
      );

      parts.push(
        `Technical accuracy: ${formatScore(item.technicalAccuracy) ?? "not available"} out of 10.`
      );

      parts.push(
        `Relevance: ${formatScore(item.relevance) ?? "not available"} out of 10.`
      );

      parts.push(
        `Communication: ${formatScore(item.communication) ?? "not available"} out of 10.`
      );

      if (item.feedback) {
        parts.push(`Feedback: ${item.feedback}`);
      }

      if (Array.isArray(item.strengths) && item.strengths.length) {
        parts.push(`Strengths: ${item.strengths.join(". ")}.`);
      }

      if (Array.isArray(item.improvements) && item.improvements.length) {
        parts.push(`Areas to improve: ${item.improvements.join(". ")}.`);
      }
    });

    return parts.join(" ");
  }

  function speakText(text) {
    if (
      !text ||
      !speakerOn ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    window.speechSynthesis.cancel();
    setIsSpeaking(false);

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    const preferredVoice = voices.find((voice) =>
      /en-IN|en-US|en-GB/i.test(voice.lang)
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function replayFinalReport() {
    speakText(buildFinalReportSpeech());
  }

  // Read each generated interview question aloud.
  useEffect(() => {
    if (
      !speakerOn ||
      ended ||
      !aiQuestion ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    const timer = window.setTimeout(
      () => speakText(aiQuestion),
      250
    );

    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis.cancel();
    };
  }, [aiQuestion, speakerOn, ended]);

  // Read the complete report only after the interview ends.
  useEffect(() => {
    if (
      !ended ||
      !speakerOn ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    const timer = window.setTimeout(
      () => speakText(buildFinalReportSpeech()),
      500
    );

    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis.cancel();
    };
  }, [ended, speakerOn]);

  // Interview timer
  useEffect(() => {
    if (ended) return;

    const interval = setInterval(() => {
      setElapsed((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [ended]);

  // Camera and microphone cleanup
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      if (audioStreamRef.current) {
        audioStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }

      if (deepgramSocketRef.current) {
        deepgramSocketRef.current.close();
      }
    };
  }, []);

  // Generate opening question using Gemini
  useEffect(() => {
    let isMounted = true;

    async function generateOpeningQuestion() {
      try {
        if (!setup.resumeId) {
          throw new Error(
            "No resume selected. Please configure your interview again."
          );
        }

        setQuestionLoading(true);
        setQuestionError("");

        const response = await apiRequest(
          "/api/interviews/questions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              resumeId: Number(setup.resumeId),
              jobRole: setup.jobRole,
              interviewType: setup.interviewType,
              difficulty: setup.difficulty,
            }),
          }
        );

        const data = await response.json();

        if (!data.question) {
          throw new Error(
            "No interview question was generated."
          );
        }

        if (isMounted) {
          setAiQuestion(data.question);

          setMessages((previous) => [
            ...previous,
            {
              role: "interviewer",
              text: data.question,
            },
          ]);
        }
      } catch (error) {
        console.error(
          "AI question generation failed:",
          error
        );

        if (isMounted) {
          setQuestionError(
            error.message ||
              "Failed to generate the interview question."
          );
        }
      } finally {
        if (isMounted) {
          setQuestionLoading(false);
        }
      }
    }

    generateOpeningQuestion();

    return () => {
      isMounted = false;
    };
  }, []);

  function stopMicrophone() {
    const recorder = mediaRecorderRef.current;
    const socket = deepgramSocketRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    if (audioStreamRef.current) {
      audioStreamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      audioStreamRef.current = null;
    }

    if (
      socket &&
      socket.readyState === WebSocket.OPEN
    ) {
      try {
        socket.send(
          JSON.stringify({ type: "CloseStream" })
        );
      } catch (error) {
        console.warn(
          "Could not send Deepgram close message:",
          error
        );
      }

      window.setTimeout(() => {
        if (
          socket.readyState === WebSocket.OPEN ||
          socket.readyState === WebSocket.CONNECTING
        ) {
          socket.close();
        }
      }, 300);
    } else if (
      socket &&
      socket.readyState === WebSocket.CONNECTING
    ) {
      socket.close();
    }

    mediaRecorderRef.current = null;
    deepgramSocketRef.current = null;

    setMuted(true);
    setMicLoading(false);
    setInterimTranscript("");
  }

  async function toggleMicrophone() {
    if (!muted) {
      stopMicrophone();
      return;
    }

    try {
      setMicLoading(true);
      setMicError("");
      setInterimTranscript("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Microphone access is not supported by this browser."
        );
      }

      // Fetch a short-lived token from the backend.
      const tokenResponse = await apiRequest(
        "/api/deepgram/token",
        {
          method: "GET",
        }
      );

      const tokenData = await tokenResponse.json();

      if (!tokenData.accessToken) {
        throw new Error(
          "The backend did not return a Deepgram access token."
        );
      }

      const audioStream =
        await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });

      audioStreamRef.current = audioStream;

      if (!window.MediaRecorder) {
        throw new Error(
          "Audio recording is not supported by this browser."
        );
      }

      const mimeType = MediaRecorder.isTypeSupported(
        "audio/webm;codecs=opus"
      )
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = mimeType
        ? new MediaRecorder(audioStream, { mimeType })
        : new MediaRecorder(audioStream);

      mediaRecorderRef.current = recorder;

      const params = new URLSearchParams({
        model: "nova-3",
        language: "en-US",
        smart_format: "true",
        punctuate: "true",
        interim_results: "true",
        utterance_end_ms: "1000",
        vad_events: "true",
      });

      // Deepgram temporary JWT authentication.
      const socket = new WebSocket(
        `wss://api.deepgram.com/v1/listen?${params.toString()}`,
        ["bearer", tokenData.accessToken]
      );

      deepgramSocketRef.current = socket;

      socket.onopen = () => {
        if (deepgramSocketRef.current !== socket) return;

        setMuted(false);
        setMicLoading(false);

        recorder.ondataavailable = (event) => {
          if (
            event.data.size > 0 &&
            socket.readyState === WebSocket.OPEN
          ) {
            socket.send(event.data);
          }
        };

        recorder.onerror = (event) => {
          console.error(
            "Microphone recorder error:",
            event.error
          );

          setMicError(
            "There was a problem capturing microphone audio."
          );
        };

        recorder.start(250);
      };

      socket.onmessage = (event) => {
        try {
          const result = JSON.parse(event.data);

          const transcript =
            result.channel?.alternatives?.[0]?.transcript?.trim();

          if (!transcript) return;

          if (result.is_final) {
            setFinalTranscript((previous) =>
              `${previous}${previous ? " " : ""}${transcript}`
            );

            setInterimTranscript("");
          } else {
            setInterimTranscript(transcript);
          }
        } catch (error) {
          console.error(
            "Could not process Deepgram response:",
            error
          );
        }
      };

      socket.onerror = (event) => {
        console.error("Deepgram WebSocket error:", event);

        setMicError(
          "Could not connect to Deepgram. Please try again."
        );

        setMicLoading(false);
        setMuted(true);
      };

      socket.onclose = (event) => {
        if (deepgramSocketRef.current === socket) {
          setMuted(true);
          setMicLoading(false);

          if (event.code !== 1000 && !ended) {
            setMicError(
              "The transcription connection closed unexpectedly. Please reconnect."
            );
          }
        }
      };
    } catch (error) {
      console.error(
        "Microphone/Deepgram setup failed:",
        error
      );

      setMicError(
        error.message ||
          "Unable to start live transcription."
      );

      setMicLoading(false);
      setMuted(true);

      if (audioStreamRef.current) {
        audioStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());

        audioStreamRef.current = null;
      }

      if (deepgramSocketRef.current) {
        deepgramSocketRef.current.close();
        deepgramSocketRef.current = null;
      }
    }
  }
    async function toggleCamera() {
    if (cameraOn) {
      streamRef.current
        ?.getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      setCameraOn(false);
      return;
    }

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraOn(true);
    } catch (error) {
      console.error("Camera access failed:", error);
      alert("Camera access was denied or is unavailable.");
    }
  }

  async function handleSendAnswer() {
    const candidateAnswer = [
      finalTranscript.trim(),
      answer.trim(),
    ]
      .filter(Boolean)
      .join("\n");

    if (!candidateAnswer || actionLoading || !aiQuestion) {
      return;
    }

    if (!muted) {
      setActionError(
        "Please stop your microphone before submitting your answer."
      );
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      const response = await apiRequest(
        "/api/interviews/evaluate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          
            body: JSON.stringify({
              sessionId: Number(setup.sessionId),
              question: aiQuestion,
              candidateAnswer,
              jobRole: setup.jobRole,
              difficulty: setup.difficulty,
            }),

        }
      );

      const data = await response.json();
      const result = data.evaluation;

      if (
        !result ||
        typeof result !== "object"
      ) {
        throw new Error(
          "The AI evaluation was not returned in the expected format."
        );
      }

      setEvaluationHistory((previous) => [
        ...previous,
        result,
      ]);

      setMessages((previous) => [
        ...previous,
        {
          role: "candidate",
          text: candidateAnswer,
        },
        ...(result.followUpQuestion?.trim()
          ? [
              {
                role: "interviewer",
                text: result.followUpQuestion,
              },
            ]
          : []),
      ]);

      if (result.followUpQuestion?.trim()) {
        setAiQuestion(result.followUpQuestion);
      }

      setAnswer("");
      setFinalTranscript("");
      setInterimTranscript("");
    } catch (error) {
      console.error(
        "Answer evaluation failed:",
        error
      );

      setActionError(
        error.message || "Failed to evaluate your answer."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSkipQuestion() {
    if (
      !aiQuestion ||
      actionLoading ||
      questionLoading
    ) {
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      // A skipped answer is discarded and never evaluated.
      if (!muted || micLoading) {
        stopMicrophone();
      }

      const previousQuestions = messages
        .filter(
          (message) => message.role === "interviewer"
        )
        .map((message) => message.text);

      if (!previousQuestions.includes(aiQuestion)) {
        previousQuestions.push(aiQuestion);
      }

      const response = await apiRequest(
        "/api/interviews/skip",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resumeId: Number(setup.resumeId),
            jobRole: setup.jobRole,
            interviewType: setup.interviewType,
            difficulty: setup.difficulty,
            currentQuestion: aiQuestion,
            previousQuestions,
          }),
        }
      );

      const data = await response.json();

      if (!data.question?.trim()) {
        throw new Error(
          "The AI did not return a new question."
        );
      }

      setAiQuestion(data.question);
      setAnswer("");
      setFinalTranscript("");
      setInterimTranscript("");

      setMessages((previous) => [
        ...previous,
        {
          role: "interviewer",
          text: data.question,
        },
      ]);
    } catch (error) {
      console.error(
        "Skipping interview question failed:",
        error
      );

      setActionError(
        error.message ||
          "Could not generate the next question."
      );
    } finally {
      setActionLoading(false);
    }
  }

  
async function handleEndInterview() {
  const confirmed = window.confirm(
    "Are you sure you want to end this interview?"
  );

  if (!confirmed) return;

  try {
    if (!setup.sessionId) {
      throw new Error("Interview session ID is missing.");
    }

    // Mark the interview session as ended early in the database
    const response = await apiRequest(
      `/api/interviews/${Number(setup.sessionId)}/end-early`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || "Failed to end interview session."
      );
    }

    // Save the existing interview report
    try {
      sessionStorage.setItem(
        "prepzo_last_interview_report",
        JSON.stringify({
          jobRole: role,
          interviewType,
          difficulty,
          durationSeconds: elapsed,
          completedAt: new Date().toISOString(),
          evaluations: evaluationHistory,
          averageOverallScore: averageScore,
        })
      );
    } catch (storageError) {
      console.warn(
        "Could not store the interview report in this session:",
        storageError
      );
    }

    setEnded(true);
    stopMicrophone();

    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);

  } catch (error) {
    console.error("Error ending interview:", error);
    window.alert(error.message || "Could not end the interview.");
  }
}


  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const duration = Number(setup.duration) || 30;
  const progress = Math.min(
    (elapsed / (duration * 60)) * 100,
    100
  );

  const role = setup.jobRole || "Software Engineer";
  const interviewType = setup.interviewType || "Mixed";
  const difficulty = setup.difficulty || "Intermediate";

  if (ended) {
    return (
      <div className="min-h-screen bg-[#f5f7fb] px-4 py-10 text-slate-900 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-5xl"
        >
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-9">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <PhoneOff size={28} />
              </div>

              <h1 className="mt-5 text-2xl font-extrabold">
                Interview performance report
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Your results are based only on answers you submitted.
                Skipped questions are not included in the scores.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  onClick={replayFinalReport}
                  disabled={!speakerOn}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  <Volume2 size={15} />
                  Read report aloud
                </button>

                <button
                  onClick={() =>
                    setSpeakerOn((value) => !value)
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {speakerOn ? (
                    <VolumeX size={15} />
                  ) : (
                    <Volume2 size={15} />
                  )}

                  {speakerOn
                    ? "Turn voice off"
                    : "Turn voice on"}
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Average overall score
                </p>

                <p className="mt-2 text-4xl font-extrabold text-blue-700">
                  {averageScore === null
                    ? "—"
                    : formatScore(averageScore)}
                  <span className="text-base text-slate-400">
                    /10
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Answers evaluated
                </p>

                <p className="mt-2 text-4xl font-extrabold">
                  {evaluationHistory.length}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Session duration
                </p>

                <p className="mt-2 text-4xl font-extrabold">
                  {formatTime(elapsed)}
                </p>
              </div>
            </div>

            {evaluationHistory.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                No answers were evaluated in this session.
                Your skipped questions have not affected your score.
              </div>
            ) : (
              <div className="mt-8 space-y-6">
                <h2 className="text-lg font-extrabold">
                  Detailed answer evaluations
                </h2>

                {evaluationHistory.map((item, index) => (
                  <section
                    key={index}
                    className="rounded-2xl border border-slate-200 p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-base font-bold">
                        Answer {index + 1}
                      </h3>

                      <div className="rounded-xl bg-blue-50 px-4 py-2 text-center">
                        <p className="text-[10px] font-semibold uppercase text-blue-600">
                          Overall score
                        </p>

                        <p className="text-2xl font-extrabold text-blue-700">
                          {formatScore(item.overallScore) ?? "—"}
                          <span className="text-xs">/10</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {[
                        [
                          "Technical accuracy",
                          item.technicalAccuracy,
                        ],
                        ["Relevance", item.relevance],
                        [
                          "Communication",
                          item.communication,
                        ],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl bg-slate-50 p-4"
                        >
                          <p className="text-xs text-slate-500">
                            {label}
                          </p>

                          <p className="mt-1 text-xl font-bold">
                            {formatScore(value) ?? "—"}
                            <span className="text-xs text-slate-400">
                              /10
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>

                    {item.feedback && (
                      <div className="mt-4 rounded-xl bg-slate-50 p-4">
                        <h4 className="mb-2 text-xs font-bold text-slate-700">
                          Detailed feedback
                        </h4>

                        <p className="text-sm leading-6 text-slate-600">
                          {item.feedback}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <h4 className="mb-2 text-xs font-bold text-emerald-700">
                          Strengths
                        </h4>

                        {Array.isArray(item.strengths) &&
                        item.strengths.length ? (
                          <ul className="space-y-2 text-sm leading-5 text-slate-600">
                            {item.strengths.map(
                              (point, pointIndex) => (
                                <li key={pointIndex}>
                                  ✓ {point}
                                </li>
                              )
                            )}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No strengths were provided.
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="mb-2 text-xs font-bold text-amber-700">
                          Areas to improve
                        </h4>

                        {Array.isArray(item.improvements) &&
                        item.improvements.length ? (
                          <ul className="space-y-2 text-sm leading-5 text-slate-600">
                            {item.improvements.map(
                              (point, pointIndex) => (
                                <li key={pointIndex}>
                                  • {point}
                                </li>
                              )
                            )}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No improvement suggestions were provided.
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            )}

            <button
              onClick={() => window.location.reload()}
              className="mt-8 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Return to dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1120] text-white">
      {/* Top navigation */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#101827] px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400">
            <Sparkles size={21} />
          </div>

          <div>
            <h1 className="text-base font-extrabold tracking-tight">
              Prepzo<span className="text-cyan-400">.</span>
            </h1>

            <p className="text-[10px] text-slate-400">
              AI Interview Workspace
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

            <span className="text-xs font-semibold text-emerald-300">
              Session active
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <Clock3 size={15} className="text-cyan-400" />

            <span className="font-mono text-sm font-semibold">
              {formatTime(elapsed)}
            </span>
          </div>
        </div>
      </header>

      {/* Interview information */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:px-6 lg:px-8">
        <div>
          <h2 className="text-sm font-bold text-white">
            {role}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {interviewType} Interview · {difficulty} · {duration} minutes
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          Personalized interview session
        </div>
      </div>

      {/* Progress */}
      <div className="px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mb-2 flex justify-between text-[10px] font-medium text-slate-400">
          <span>Session progress</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            animate={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
          />
        </div>
      </div>

      {/* Main workspace */}
      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_320px] lg:p-8">
        {/* Interviewer area */}
        <section className="min-w-0 space-y-4">
          <div className="relative flex min-h-[360px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#17243b] via-[#111d32] to-[#080e1b] shadow-2xl sm:min-h-[480px] lg:min-h-[580px]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(37,99,235,0.18),transparent_60%)]" />

            <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
              <div className="mb-7 w-full max-w-md">
                <AIOrb
                  status={
                    questionLoading
                      ? "thinking"
                      : isSpeaking
                        ? "speaking"
                        : !muted
                          ? "listening"
                          : "idle"
                  }
                />
              </div>

              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1.5 text-[10px] font-semibold text-blue-200">
                <Sparkles size={13} />
                AI INTERVIEWER
              </div>

              <h2 className="text-xl font-bold sm:text-2xl">
                {questionLoading
                  ? "Preparing your interview..."
                  : questionError
                    ? "Unable to connect to AI interviewer"
                    : "Your interviewer is ready"}
              </h2>

              <div className="mt-5 max-w-2xl rounded-2xl border border-white/10 bg-white/5 p-5 text-left">
                <p className="mb-2 text-[10px] font-bold tracking-wider text-cyan-300">
                  {questionLoading
                    ? "GENERATING QUESTION"
                    : questionError
                      ? "CONNECTION ERROR"
                      : "OPENING QUESTION"}
                </p>

                {questionLoading ? (
                  <div className="flex items-center gap-3 py-3 text-sm text-slate-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />

                    Gemini is preparing a personalized question based on your
                    resume...
                  </div>
                ) : questionError ? (
                  <div className="space-y-3">
                    <p className="text-sm leading-6 text-red-300">
                      {questionError}
                    </p>

                    <button
                      onClick={() => window.location.reload()}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  <p className="text-sm leading-7 text-slate-200 sm:text-base">
                    {aiQuestion}
                  </p>
                )}
              </div>

              {!questionLoading && !questionError && (
                <div className="mt-5 flex items-center gap-2 rounded-full bg-emerald-400/10 px-4 py-2 text-xs text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  AI question generated successfully
                </div>
              )}
            </div>

            {/* Interviewer footer */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/20 px-4 py-4 sm:px-6">
              <div>
                <p className="text-sm font-bold">
                  AI Interviewer
                </p>

                <p className="mt-1 text-[10px] text-slate-400">
                  Gemini-powered question generation
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    aiQuestion
                      ? "bg-emerald-400"
                      : questionError
                        ? "bg-red-400"
                        : "bg-amber-400"
                  }`}
                />

                <span className="text-xs text-slate-400">
                  {aiQuestion
                    ? "AI connected"
                    : questionError
                      ? "Connection failed"
                      : "Connecting"}
                </span>
              </div>
            </div>
          </div>
                    {/* Captions */}
          {captionsOn && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/10 bg-[#131e30] p-5"
            >
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-cyan-300">
                <Captions size={16} />
                LIVE CAPTIONS
              </div>

              <div className="space-y-3 text-sm leading-7 text-slate-300">
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                    AI interviewer
                  </p>

                  <p>
                    {questionLoading
                      ? "Waiting for the AI interviewer to generate your first question..."
                      : questionError
                        ? "Your interview question could not be loaded."
                        : aiQuestion}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    Your live response
                  </p>

                  <p>
                    {finalTranscript || interimTranscript ? (
                      <>
                        {finalTranscript}
                        {finalTranscript && interimTranscript ? " " : ""}
                        <span className="text-cyan-200">
                          {interimTranscript}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-500">
                        {muted
                          ? "Turn on your microphone to start live transcription."
                          : "Listening for your response..."}
                      </span>
                    )}
                  </p>
                </div>

                {micError && (
                  <p className="rounded-lg border border-red-400/20 bg-red-400/10 p-2 text-xs text-red-300">
                    {micError}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* Candidate answer */}
          <div className="rounded-2xl border border-white/10 bg-[#131e30] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-300">
              <MessageSquare size={16} className="text-cyan-400" />
              Your response
            </div>

            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              rows={3}
              className="w-full resize-none rounded-xl border border-white/10 bg-[#0b1424] p-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400"
            />

            {actionError && (
              <p className="mt-3 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-xs text-red-300">
                {actionError}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={handleSkipQuestion}
                disabled={
                  actionLoading ||
                  questionLoading ||
                  !aiQuestion
                }
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {actionLoading ? "Please wait..." : "Skip question"}
              </button>

              <button
                onClick={handleSendAnswer}
                disabled={
                  (!answer.trim() && !finalTranscript.trim()) ||
                  actionLoading ||
                  !aiQuestion ||
                  !muted
                }
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {actionLoading
                  ? "Processing..."
                  : "Submit response"}
              </button>
            </div>

            {!muted && (
              <p className="mt-2 text-right text-[10px] text-amber-300">
                Stop the microphone before submitting your spoken answer.
              </p>
            )}
          </div>
        </section>

        {/* Right panel */}
        <aside className="space-y-4">
          {/* Camera */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#131e30]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="text-sm font-bold">
                  Your camera
                </p>

                <p className="mt-1 text-[10px] text-slate-400">
                  Candidate preview
                </p>
              </div>

              <span
                className={`h-2 w-2 rounded-full ${
                  cameraOn
                    ? "bg-emerald-400"
                    : "bg-slate-500"
                }`}
              />
            </div>

            <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-[#080e1b]">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover ${
                  cameraOn ? "" : "hidden"
                }`}
              />

              {!cameraOn && (
                <div className="flex flex-col items-center gap-3 text-slate-500">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
                    <VideoOff size={24} />
                  </div>

                  <span className="text-xs">
                    Camera is off
                  </span>
                </div>
              )}

              {cameraOn && (
                <span className="absolute bottom-3 left-3 rounded-lg bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-white">
                  You
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 p-3">
              <span className="text-[10px] text-slate-400">
                {cameraOn
                  ? "Camera enabled"
                  : "Camera disabled"}
              </span>

              <button
                onClick={toggleCamera}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold transition hover:bg-white/10"
              >
                {cameraOn ? (
                  <Video size={14} />
                ) : (
                  <VideoOff size={14} />
                )}

                {cameraOn ? "Turn off" : "Turn on"}
              </button>
            </div>
          </div>

          {/* Session details */}
          <div className="rounded-2xl border border-white/10 bg-[#131e30] p-5">
            <h3 className="text-sm font-bold">
              Session details
            </h3>

            <div className="mt-5 space-y-4">
              {[
                ["Job role", role],
                ["Interview type", interviewType],
                ["Difficulty", difficulty],
                ["Duration", `${duration} minutes`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-slate-400">
                    {label}
                  </span>

                  <span className="text-xs font-semibold text-slate-200">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Conversation */}
          <div className="rounded-2xl border border-white/10 bg-[#131e30] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">
                Conversation
              </h3>

              <span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-[10px] text-blue-300">
                {messages.length} messages
              </span>
            </div>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
              {messages.length === 0 ? (
                <p className="py-6 text-center text-xs leading-5 text-slate-500">
                  {questionLoading
                    ? "Waiting for your first interview question..."
                    : "Your conversation will appear here."}
                </p>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={index}
                    className="rounded-xl bg-white/5 p-3"
                  >
                    <p
                      className={`mb-1 text-[10px] font-bold ${
                        message.role === "interviewer"
                          ? "text-blue-300"
                          : "text-cyan-300"
                      }`}
                    >
                      {message.role === "interviewer"
                        ? "AI Interviewer"
                        : "You"}
                    </p>

                    <p className="text-xs leading-5 text-slate-300">
                      {message.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </main>

      {/* Bottom controls */}
      <footer className="sticky bottom-0 z-20 border-t border-white/10 bg-[#101827]/95 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-3">
          <ControlButton
            icon={muted ? MicOff : Mic}
            label={
              micLoading
                ? "Connecting..."
                : muted
                  ? "Start mic"
                  : "Mute"
            }
            active={!muted}
            onClick={toggleMicrophone}
          />

          <ControlButton
            icon={cameraOn ? Video : VideoOff}
            label={cameraOn ? "Camera on" : "Camera off"}
            active={cameraOn}
            onClick={toggleCamera}
          />

          <ControlButton
            icon={speakerOn ? Volume2 : VolumeX}
            label="Speaker"
            active={speakerOn}
            onClick={() =>
              setSpeakerOn((value) => !value)
            }
          />

          <ControlButton
            icon={Captions}
            label="Captions"
            active={captionsOn}
            onClick={() =>
              setCaptionsOn(!captionsOn)
            }
          />

          <ControlButton
            icon={MessageSquare}
            label="Chat"
            active={showChat}
            onClick={() =>
              setShowChat(!showChat)
            }
          />

          <button
            onClick={handleEndInterview}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-red-950/20 transition hover:bg-red-500"
          >
            <PhoneOff size={17} />
            End interview
          </button>
        </div>

        <p className="mt-3 text-center text-[10px] text-slate-500">
          {micLoading
            ? "Connecting securely to Deepgram..."
            : muted
              ? "Microphone is off · Start mic to enable live transcription"
              : "Microphone active · Live transcription enabled"}
        </p>
      </footer>

      {/* Chat panel */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed bottom-24 right-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/10 bg-[#18243a] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">
                Interview chat
              </h3>

              <button
                onClick={() => setShowChat(false)}
                className="text-slate-400 hover:text-white"
              >
                ×
              </button>
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto">
              {messages.length === 0 ? (
                <p className="py-8 text-center text-xs leading-6 text-slate-400">
                  Your interview conversation will appear here.
                </p>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={index}
                    className="rounded-xl bg-white/5 p-3"
                  >
                    <p className="mb-1 text-[10px] font-bold text-cyan-300">
                      {message.role === "interviewer"
                        ? "AI Interviewer"
                        : "You"}
                    </p>

                    <p className="text-xs leading-5 text-slate-300">
                      {message.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ControlButton({
  icon: Icon,
  label,
  active,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      className={`flex min-w-[65px] flex-col items-center gap-1.5 rounded-xl px-3 py-2.5 transition ${
        active
          ? "bg-white/10 text-white hover:bg-white/15"
          : "bg-white/5 text-slate-400 hover:bg-white/10"
      }`}
    >
      <Icon size={19} />
      <span className="text-[10px] font-medium">
        {label}
      </span>
    </button>
  );
}