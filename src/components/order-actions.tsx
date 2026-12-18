"use client";

import { Download, LoaderCircle, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-token";
import type { BuyerOrder } from "@/lib/dashboard-api";

type OrderReview = NonNullable<BuyerOrder["review"]>;

export function OrderActions({
  order,
  onReviewed,
}: {
  order: BuyerOrder;
  onReviewed: (review: OrderReview) => void;
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function downloadInvoice() {
    setIsDownloading(true);
    try {
      const response = await authenticatedFetch(
        `/api/orders/${encodeURIComponent(order.tranId)}/invoice`,
        { credentials: "include", cache: "no-store" },
      );
      if (!response.ok) {
        let message = "The invoice could not be downloaded.";
        try {
          const payload: unknown = await response.json();
          if (
            typeof payload === "object" &&
            payload !== null &&
            "message" in payload &&
            typeof payload.message === "string"
          ) {
            message = payload.message;
          }
        } catch {
          // Keep the explicit fallback message when the server response is not JSON.
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      if (blob.type !== "application/pdf") {
        throw new Error("The invoice service returned an invalid file.");
      }
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `KrishiHaat-invoice-${order.tranId}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      toast.success("Invoice downloaded.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "The invoice could not be downloaded.");
    } finally {
      setIsDownloading(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await authenticatedFetch(
        `/api/orders/${encodeURIComponent(order.tranId)}/review`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating, comment: comment.trim() }),
        },
      );
      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "message" in payload &&
          typeof payload.message === "string"
            ? payload.message
            : "Your review could not be saved.";
        throw new Error(message);
      }
      if (
        typeof payload !== "object" ||
        payload === null ||
        !("review" in payload) ||
        typeof payload.review !== "object" ||
        payload.review === null ||
        !("rating" in payload.review) ||
        typeof payload.review.rating !== "number" ||
        !("comment" in payload.review) ||
        typeof payload.review.comment !== "string"
      ) {
        throw new Error("The review service returned an invalid response.");
      }
      const savedReview = {
        rating: payload.review.rating,
        comment: payload.review.comment,
      };
      onReviewed(savedReview);
      setIsReviewOpen(false);
      toast.success("Thanks for sharing your review.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Your review could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {order.paymentStatus === "paid" && (
        <button
          type="button"
          onClick={() => void downloadInvoice()}
          disabled={isDownloading}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200 px-3 text-xs font-semibold text-stone-700 transition hover:border-emerald-300 hover:text-emerald-900 disabled:opacity-60"
        >
          {isDownloading ? (
            <LoaderCircle aria-hidden="true" size={14} className="animate-spin" />
          ) : (
            <Download aria-hidden="true" size={14} />
          )}
          {isDownloading ? "Preparing…" : "Invoice PDF"}
        </button>
      )}

      {order.status === "delivered" && order.paymentStatus === "paid" && (
        order.review ? (
          <div className="max-w-56 text-xs text-stone-600">
            <p className="inline-flex items-center gap-1 font-bold text-amber-700">
              <Star aria-hidden="true" size={13} className="fill-amber-400" />
              {order.review.rating}/5
            </p>
            <p className="mt-1 break-words">{order.review.comment}</p>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setIsReviewOpen((open) => !open)}
              aria-expanded={isReviewOpen}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              <Star aria-hidden="true" size={14} />
              {isReviewOpen ? "Close review" : "Rate this harvest"}
            </button>
            {isReviewOpen && (
              <form onSubmit={submitReview} className="w-full min-w-56 space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3">
                <fieldset>
                  <legend className="text-xs font-semibold text-stone-700">Your rating</legend>
                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        aria-pressed={rating === value}
                        onClick={() => setRating(value)}
                        className="rounded p-1 text-amber-500 focus-visible:outline-2 focus-visible:outline-amber-500"
                      >
                        <Star
                          aria-hidden="true"
                          size={18}
                          className={value <= rating ? "fill-amber-400" : ""}
                        />
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="block text-xs font-semibold text-stone-700">
                  Short review
                  <textarea
                    required
                    minLength={1}
                    maxLength={500}
                    rows={3}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className="mt-1 w-full resize-y rounded-lg border border-stone-200 bg-white p-2 text-xs font-normal text-stone-800 outline-none focus:border-emerald-600"
                    placeholder="How was your harvest?"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isSubmitting || !comment.trim()}
                  className="kh-button-primary min-h-9 w-full rounded-lg px-3 text-xs"
                >
                  {isSubmitting ? "Submitting…" : "Submit review"}
                </button>
              </form>
            )}
          </>
        )
      )}
    </div>
  );
}
