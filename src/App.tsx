import { useCallback, useEffect, useMemo, useState } from "react";
import { QuizView } from "./components/QuizView";
import { ResultView } from "./components/ResultView";
import { WelcomeView } from "./components/WelcomeView";
import { TOTAL_QUESTIONS } from "./data/assessment";
import {
  getOrCreateSessionId,
  resetSessionId,
  saveDiagnosticContact,
  saveDiagnosticResult,
  trackFunnelEvent,
} from "./services/diagnosticsService";
import {
  calculateScore,
  computeInternalLeadScore,
  getMaturityLevel,
  getTopBottlenecks,
  getUrlLeadContext,
} from "./utils/scoring";
import type {
  AnswerValue,
  AppView,
  ContactSubmission,
  DiagnosticRecord,
} from "./types";

function createEmptyAnswers(): Array<AnswerValue | null> {
  return Array.from({ length: TOTAL_QUESTIONS }, () => null);
}

export default function App() {
  const leadContext = useMemo(() => getUrlLeadContext(), []);

  const [view, setView] = useState<AppView>(() => {
    if (typeof window === "undefined") return "welcome";
    const params = new URLSearchParams(window.location.search);
    return params.get("autostart") === "1" ? "quiz" : "welcome";
  });

  const [sessionId, setSessionId] = useState<string>(() =>
    getOrCreateSessionId(),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<AnswerValue | null>>(() =>
    createEmptyAnswers(),
  );
  const [resultRecord, setResultRecord] = useState<DiagnosticRecord | null>(
    null,
  );
  const [isSubmittingResult, setIsSubmittingResult] = useState(false);

  useEffect(() => {
    document.body.dataset.view = view;
  }, [view]);

  useEffect(() => {
    trackFunnelEvent(sessionId, "visit", {
      nombre: leadContext.nombre,
      empresa: leadContext.empresa,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = useCallback(() => {
    const freshId = resetSessionId();
    setSessionId(freshId);
    setAnswers(createEmptyAnswers());
    setCurrentIndex(0);
    setResultRecord(null);
    trackFunnelEvent(freshId, "start_quiz");
    setView("quiz");
  }, []);

  const handleSelectAnswer = useCallback(
    (questionIndex: number, value: AnswerValue) => {
      setAnswers((prev) => {
        const next = [...prev];
        next[questionIndex] = value;
        return next;
      });
    },
    [],
  );

  const handleAdvance = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, TOTAL_QUESTIONS - 1));
  }, []);

  const handleBack = useCallback(() => {
    if (currentIndex === 0) {
      setView("welcome");
    } else {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleFinish = useCallback(
    async (finalAnswers: AnswerValue[]) => {
      setIsSubmittingResult(true);
      try {
        const saved = await saveDiagnosticResult(sessionId, finalAnswers);
        setResultRecord(saved);
        trackFunnelEvent(sessionId, "complete_quiz", { score: saved.score });
        setView("result");
      } catch {
        const fallbackScore = calculateScore(finalAnswers);
        const levelDef = getMaturityLevel(fallbackScore);
        setResultRecord({
          sessionId,
          timestamp: new Date().toISOString(),
          answers: finalAnswers,
          score: fallbackScore,
          level: levelDef.level,
          levelName: levelDef.name,
          bottlenecks: getTopBottlenecks(finalAnswers, 3),
          leadScore: computeInternalLeadScore(fallbackScore, finalAnswers, null),
          contactSubmitted: false,
          emailSent: false,
        });
        setView("result");
      } finally {
        setIsSubmittingResult(false);
      }
    },
    [sessionId],
  );

  const handleSubmitContact = useCallback(
    async (contact: ContactSubmission) => {
      if (!resultRecord) return;
      const updated = await saveDiagnosticContact(resultRecord, contact);
      trackFunnelEvent(sessionId, "submit_contact", {
        priority: updated.leadScore.priority,
      });
      setResultRecord(updated);
    },
    [resultRecord, sessionId],
  );

  const handleClickMeetingCta = useCallback(() => {
    trackFunnelEvent(sessionId, "click_meeting_cta");
  }, [sessionId]);

  return (
    <>
      {view === "welcome" && (
        <WelcomeView leadContext={leadContext} onStart={handleStart} />
      )}

      {view === "quiz" && (
        <QuizView
          currentIndex={currentIndex}
          answers={answers}
          onSelectAnswer={handleSelectAnswer}
          onAdvance={handleAdvance}
          onBack={handleBack}
          onFinish={(finalAnswers) => {
            void handleFinish(finalAnswers);
          }}
          isSubmitting={isSubmittingResult}
        />
      )}

      {view === "result" && resultRecord && (
        <ResultView
          record={resultRecord}
          leadContext={leadContext}
          onSubmitContact={handleSubmitContact}
          onClickMeetingCta={handleClickMeetingCta}
          onRestart={handleStart}
        />
      )}
    </>
  );
}