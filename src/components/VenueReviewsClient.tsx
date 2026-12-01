"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import type { VenueReview } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export function VenueReviewsClient({
  venueId,
  initialReviews,
}: {
  venueId: string;
  initialReviews: VenueReview[];
}) {
  const router = useRouter();
  const { user, notify } = useAuth();
  const [reviews, setReviews] = useState<VenueReview[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      notify("Sign in to leave a venue review", "info");
      router.push("/auth");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/venues/${venueId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not submit review", "error");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setComment("");
      notify("Thanks for reviewing this venue!");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-xl font-extrabold text-slate-900">Player Reviews ({reviews.length})</h2>

      <form onSubmit={submitReview} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Rate turf quality, lighting & amenities</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setRating(n)}
                className="p-0.5"
                aria-label={`Rate ${n} stars`}
              >
                <Star
                  className={`h-5 w-5 ${
                    n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <input
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share turf bounce, floodlights, or parking notes..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          >
            Post
          </button>
        </div>
      </form>

      <div className="mt-5 space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: r.avatarColor }}
                >
                  {r.userName.slice(0, 1)}
                </span>
                <span className="text-sm font-bold text-slate-900">{r.userName}</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {r.rating}.0
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
