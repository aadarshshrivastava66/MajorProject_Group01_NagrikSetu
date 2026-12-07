import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import backendApi from "../api/backendApi";
import { useAuth } from "../context/AuthContext";

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

function FeedbackPage() {
  const { user, loading: authLoading } = useAuth();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState("");
  const [hasExisting, setHasExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user?.role === "citizen") fetchMyFeedback();
  }, [user]);

  // If the citizen already reviewed, pre-fill the form so they can edit it
  const fetchMyFeedback = async () => {
    try {
      const { data } = await backendApi.get("/feedback/mine");
      if (data.feedback) {
        setRating(data.feedback.rating);
        setMessage(data.feedback.message);
        setHasExisting(true);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      setError("Please select a star rating");
      return;
    }
    if (!message.trim()) {
      setError("Please write a few words about your experience");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await backendApi.post("/feedback", { rating, message });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#1a56db] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Only citizens can review
  if (user && user.role !== "citizen") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">🙏</div>
          <h2 className="text-xl font-bold text-[#0f1923] mb-2">Feedback is for citizens</h2>
          <p className="text-sm text-gray-500">Only citizen accounts can review the platform.</p>
        </div>
      </div>
    );
  }

  // Success screen
  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6 text-4xl">
            ✅
          </div>
          <h2 className="text-2xl font-extrabold text-[#0f1923] mb-2" style={{ fontFamily: "Sora, sans-serif" }}>
            Thank you!
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Your review is now visible on the home page.
          </p>
          <Link
            to="/"
            className="px-6 py-3 rounded-xl bg-[#1a56db] text-white text-sm font-bold hover:bg-[#1140a8] transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-gray-200 p-8">

          <h1 className="text-2xl font-extrabold text-[#0f1923] mb-1" style={{ fontFamily: "Sora, sans-serif" }}>
            {hasExisting ? "Update your review" : "Share your feedback"}
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            Tell us how NagarSeva has worked for you. Your review will appear on the home page.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Star rating */}
            <div>
              <label className="block text-sm font-semibold text-[#0f1923] mb-2">Your rating *</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => { setRating(star); setError(""); }}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-0.5"
                  >
                    <svg
                      width="34"
                      height="34"
                      viewBox="0 0 24 24"
                      fill={star <= (hoverRating || rating) ? "#f59e0b" : "none"}
                      stroke={star <= (hoverRating || rating) ? "#f59e0b" : "#d1d5db"}
                      strokeWidth="1.5"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </button>
                ))}
                <span className="ml-3 text-sm font-semibold text-gray-500">
                  {RATING_LABELS[hoverRating || rating]}
                </span>
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-semibold text-[#0f1923] mb-2">Your review *</label>
              <textarea
                value={message}
                onChange={(e) => { setMessage(e.target.value); setError(""); }}
                placeholder="What did you like? What could be better?"
                maxLength="300"
                rows="5"
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] resize-none"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">{message.length}/300</p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#1a56db] hover:bg-[#1140a8] text-white text-sm font-bold transition-all disabled:opacity-60"
            >
              {submitting ? "Submitting..." : hasExisting ? "Update Review" : "Submit Review"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default FeedbackPage;