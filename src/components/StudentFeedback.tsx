import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "./Navbar";
import { api } from "../lib/api";
import { Term, Subject, Feedback } from "../types";

type Step = "term" | "subject" | "form" | "done";

export const StudentFeedback = () => {
  const { currentUser } = useAuth();
  const [terms, setTerms] = useState<Term[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [myFeedbacks, setMyFeedbacks] = useState<Feedback[]>([]);
  const [step, setStep] = useState<Step>("term");
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [activeView, setActiveView] = useState<"submit" | "history">("submit");

  const [form, setForm] = useState({
    rating: 0,
    goodPoints: "",
    badPoints: "",
    suggestions: "",
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [termData, subjectData, feedbackData] = await Promise.all([
          api.terms.list(true),
          api.subjects.list(),
          api.feedbacks.mine(),
        ]);
        setTerms(termData);
        setSubjects(subjectData);
        setMyFeedbacks(feedbackData);
      } catch (err) {
        setPageError(
          err instanceof Error ? err.message : "Unable to load student data.",
        );
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, [currentUser]);

  const termSubjects = useMemo(
    () =>
      selectedTerm
        ? subjects.filter((subject) => subject.termId === selectedTerm.id)
        : [],
    [selectedTerm, subjects],
  );

  const alreadySubmitted = (subjectId: string) =>
    myFeedbacks.some((f) => f.subjectId === subjectId);

  const handleSelectTerm = (term: Term) => {
    setSelectedTerm(term);
    setSelectedSubject(null);
    setStep("subject");
  };

  const handleSelectSubject = (subject: Subject) => {
    setSelectedSubject(subject);
    setForm({ rating: 0, goodPoints: "", badPoints: "", suggestions: "" });
    setError("");
    setStep("form");
  };

  const handleSubmit = async () => {
    if (form.rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    if (!form.goodPoints.trim()) {
      setError("Please share what was good.");
      return;
    }
    if (!form.badPoints.trim()) {
      setError("Please share what needs improvement.");
      return;
    }
    if (!form.suggestions.trim()) {
      setError("Please provide your suggestions.");
      return;
    }
    if (!currentUser || !selectedSubject || !selectedTerm) return;

    setSubmitting(true);

    try {
      const feedback = await api.feedbacks.create({
        subjectId: selectedSubject.id,
        termId: selectedTerm.id,
        rating: form.rating,
        goodPoints: form.goodPoints.trim(),
        badPoints: form.badPoints.trim(),
        suggestions: form.suggestions.trim(),
      });
      setMyFeedbacks((current) => [feedback, ...current]);
      setStep("done");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit feedback.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetFlow = () => {
    setStep("term");
    setSelectedTerm(null);
    setSelectedSubject(null);
    setForm({ rating: 0, goodPoints: "", badPoints: "", suggestions: "" });
    setError("");
  };

  const getSubjectName = (id: string) =>
    subjects.find((s) => s.id === id)?.name || "—";
  const getSubjectCode = (id: string) =>
    subjects.find((s) => s.id === id)?.code || "";
  const getTermName = (id: string) =>
    terms.find((term) => term.id === id)?.name || "—";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar
          title="Student Portal"
          subtitle="Submit your anonymous feedback"
        />
        <div className="max-w-4xl mx-auto px-4 py-12 text-gray-500">
          Loading your term and subject data...
        </div>
      </div>
    );
  }

  const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        title="Student Portal"
        subtitle="Submit your anonymous feedback"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {pageError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {pageError}
          </div>
        )}

        <div className="flex gap-2 mb-6 bg-white border border-gray-200 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveView("submit")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${activeView === "submit" ? "bg-indigo-600 text-white shadow" : "text-gray-500 hover:text-gray-700"}`}
          >
            📝 Submit Feedback
          </button>
          <button
            onClick={() => setActiveView("history")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${activeView === "history" ? "bg-indigo-600 text-white shadow" : "text-gray-500 hover:text-gray-700"}`}
          >
            📋 My History ({myFeedbacks.length})
          </button>
        </div>

        {/* ── Submit Feedback Flow ── */}
        {activeView === "submit" && (
          <div>
            {/* Breadcrumb */}
            {step !== "done" && (
              <div className="flex items-center gap-2 text-sm mb-6 flex-wrap">
                {[
                  { label: "Select Term", s: "term" },
                  { label: "Select Subject", s: "subject" },
                  { label: "Give Feedback", s: "form" },
                ].map((item, i) => {
                  const stepOrder = ["term", "subject", "form"];
                  const current = stepOrder.indexOf(step);
                  const mine = stepOrder.indexOf(item.s);
                  return (
                    <div key={item.s} className="flex items-center gap-2">
                      {i > 0 && <span className="text-gray-300">›</span>}
                      <span
                        className={`font-medium ${mine === current ? "text-indigo-600" : mine < current ? "text-green-600" : "text-gray-400"}`}
                      >
                        {mine < current ? "✓ " : ""}
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Step: Select Term */}
            {step === "term" && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Select Active Term
                </h2>
                {terms.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
                    <div className="text-4xl mb-2">📅</div>
                    <p>
                      No active terms available right now. Please check back
                      later.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {terms.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleSelectTerm(t)}
                        className="bg-white border-2 border-gray-200 hover:border-indigo-500 rounded-xl p-5 text-left transition group"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold text-gray-800 group-hover:text-indigo-700">
                              {t.name}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {t.startDate} → {t.endDate}
                            </div>
                          </div>
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">
                            Active
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-3">
                          {subjects.filter((s) => s.termId === t.id).length}{" "}
                          subjects available
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step: Select Subject */}
            {step === "subject" && selectedTerm && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <button
                    onClick={() => setStep("term")}
                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center gap-1"
                  >
                    ← Back
                  </button>
                  <h2 className="text-xl font-bold text-gray-900">
                    Select Subject —{" "}
                    <span className="text-indigo-600">{selectedTerm.name}</span>
                  </h2>
                </div>
                {termSubjects.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
                    <div className="text-4xl mb-2">📚</div>
                    <p>No subjects available for this term.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {termSubjects.map((s) => {
                      const submitted = alreadySubmitted(s.id);
                      return (
                        <button
                          key={s.id}
                          onClick={() => !submitted && handleSelectSubject(s)}
                          disabled={submitted}
                          className={`border-2 rounded-xl p-5 text-left transition ${
                            submitted
                              ? "bg-gray-50 border-gray-200 cursor-not-allowed opacity-70"
                              : "bg-white border-gray-200 hover:border-indigo-500 group"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="font-mono text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded mb-2 inline-block">
                                {s.code}
                              </span>
                              <div className="font-semibold text-gray-800">
                                {s.name}
                              </div>
                              <div className="text-sm text-gray-500 mt-1">
                                Faculty: {s.faculty?.name || "Not assigned"}
                              </div>
                              <div className="text-xs text-gray-400">
                                {s.department}
                              </div>
                            </div>
                            {submitted ? (
                              <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap">
                                ✓ Submitted
                              </span>
                            ) : (
                              <span className="bg-indigo-50 text-indigo-600 text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap">
                                Give Feedback
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step: Feedback Form */}
            {step === "form" && selectedSubject && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-5">
                  <button
                    onClick={() => setStep("subject")}
                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                  >
                    ← Back
                  </button>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Feedback for {selectedSubject.name}
                    </h2>
                    <p className="text-sm text-gray-500">
                      Your identity is kept anonymous from faculty
                    </p>
                  </div>
                </div>

                {/* Subject Info Banner */}
                <div className="bg-indigo-50 rounded-lg p-4 mb-6 flex items-center gap-4">
                  <div className="text-3xl">📚</div>
                  <div>
                    <div className="font-semibold text-indigo-800">
                      {selectedSubject.name}{" "}
                      <span className="font-mono text-sm text-indigo-500">
                        ({selectedSubject.code})
                      </span>
                    </div>
                    <div className="text-sm text-indigo-600">
                      Faculty: {selectedSubject.faculty?.name || "Not assigned"}
                    </div>
                    <div className="text-xs text-indigo-400">
                      {selectedTerm?.name}
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="mb-5 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <div className="space-y-6">
                  {/* Star Rating */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Overall Rating *
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => {
                            setForm({ ...form, rating: star });
                            setError("");
                          }}
                          className="text-4xl transition-transform hover:scale-110"
                        >
                          <span
                            className={
                              (hoverRating || form.rating) >= star
                                ? "text-yellow-400"
                                : "text-gray-300"
                            }
                          >
                            ★
                          </span>
                        </button>
                      ))}
                      {(hoverRating || form.rating) > 0 && (
                        <span className="ml-3 text-sm font-medium text-gray-600">
                          {ratingLabels[hoverRating || form.rating]}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Good Points */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      👍 What was good about this class? *
                    </label>
                    <textarea
                      value={form.goodPoints}
                      onChange={(e) => {
                        setForm({ ...form, goodPoints: e.target.value });
                        setError("");
                      }}
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
                      placeholder="e.g. Clear explanations, good examples, engaging lectures..."
                    />
                  </div>

                  {/* Bad Points */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      👎 What needs improvement? *
                    </label>
                    <textarea
                      value={form.badPoints}
                      onChange={(e) =>
                        setForm({ ...form, badPoints: e.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
                      placeholder="e.g. Slides too dense, pace too fast..."
                    />
                  </div>

                  {/* Suggestions */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      💡 Suggestions *
                    </label>
                    <textarea
                      value={form.suggestions}
                      onChange={(e) =>
                        setForm({ ...form, suggestions: e.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
                      placeholder="Any suggestions to improve the course..."
                    />
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                    <span className="text-amber-500 mt-0.5">🔒</span>
                    <p className="text-xs text-amber-700">
                      Your identity is completely anonymous to faculty members.
                      Only the HOD/Admin can see your name with feedback.
                    </p>
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={
                      submitting ||
                      form.rating === 0 ||
                      !form.goodPoints.trim() ||
                      !form.badPoints.trim() ||
                      !form.suggestions.trim()
                    }
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Submitting..." : "Submit Feedback"}
                  </button>
                </div>
              </div>
            )}

            {/* Step: Done */}
            {step === "done" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-10 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Feedback Submitted!
                </h2>
                <p className="text-gray-500 mb-6">
                  Thank you for your honest feedback. It will help improve the
                  quality of education.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={resetFlow}
                    className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 font-medium text-sm"
                  >
                    Submit Another
                  </button>
                  <button
                    onClick={() => setActiveView("history")}
                    className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-50 font-medium text-sm"
                  >
                    View History
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── My Feedback History ── */}
        {activeView === "history" && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              My Feedback History
            </h2>
            {myFeedbacks.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
                <div className="text-4xl mb-2">📋</div>
                <p>You haven't submitted any feedback yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {[...myFeedbacks]
                  .sort(
                    (a, b) =>
                      new Date(b.submittedAt).getTime() -
                      new Date(a.submittedAt).getTime(),
                  )
                  .map((f) => (
                    <div
                      key={f.id}
                      className="bg-white rounded-xl border border-gray-200 p-5"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                              {getSubjectCode(f.subjectId)}
                            </span>
                            <span className="font-semibold text-gray-800">
                              {getSubjectName(f.subjectId)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {getTermName(f.termId)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-yellow-400">
                            {"★".repeat(f.rating)}
                            {"☆".repeat(5 - f.rating)}
                          </div>
                          <div className="text-xs text-gray-400">
                            {new Date(f.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        {f.goodPoints && (
                          <div className="bg-green-50 rounded-lg p-3">
                            <div className="text-xs font-semibold text-green-700 mb-1">
                              👍 Good
                            </div>
                            <p className="text-gray-600 text-xs">
                              {f.goodPoints}
                            </p>
                          </div>
                        )}
                        {f.badPoints && (
                          <div className="bg-red-50 rounded-lg p-3">
                            <div className="text-xs font-semibold text-red-700 mb-1">
                              👎 Needs Improvement
                            </div>
                            <p className="text-gray-600 text-xs">
                              {f.badPoints}
                            </p>
                          </div>
                        )}
                        {f.suggestions && (
                          <div className="bg-blue-50 rounded-lg p-3">
                            <div className="text-xs font-semibold text-blue-700 mb-1">
                              💡 Suggestions
                            </div>
                            <p className="text-gray-600 text-xs">
                              {f.suggestions}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
