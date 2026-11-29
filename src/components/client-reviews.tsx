"use client";

import { FormEvent, useEffect, useState } from "react";
import { Quote, Star } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import type { Review } from "@/lib/review-types";

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="flex gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden className={`size-4 ${n <= value ? "fill-current" : "text-rule"}`} />
      ))}
    </span>
  );
}

export function ClientReviews() {
  const { t, locale } = useLocale();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [pending, setPending] = useState(false);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/reviews")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { reviews?: Review[] }) => {
        if (!cancelled && Array.isArray(data.reviews)) setReviews(data.reviews);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus("idle");
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          project: data.get("project"),
          comment: data.get("comment"),
          rating,
          fax_number: data.get("fax_number"),
        }),
      });
      if (!res.ok) throw new Error("fail");
      const result = (await res.json()) as { ok?: boolean; review?: Review };
      if (!result.review) throw new Error("fail");
      setReviews((current) => [result.review as Review, ...current.filter((item) => item.id !== result.review?.id)]);
      setStatus("ok");
      form.reset();
      setRating(0);
    } catch {
      setStatus("error");
    } finally {
      setPending(false);
    }
  }

  return (
    <div id="avis-clients" className="mt-20 sm:mt-28">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h3 className="text-3xl font-bold text-ink">{t.reviewsTitle}</h3>
          <p className="mt-3 text-base leading-7 text-muted">{t.reviewsLead}</p>

          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
            <input
              type="text"
              name="fax_number"
              tabIndex={-1}
              autoComplete="off"
              className="sr-only"
              aria-hidden="true"
            />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t.reviewName}</span>
              <input name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t.reviewProject}</span>
              <input name="project" required minLength={2} maxLength={80} autoComplete="off" className="field" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t.reviewComment}</span>
              <textarea name="comment" required minLength={8} maxLength={500} rows={3} className="field resize-y" />
            </label>
            <fieldset>
              <legend className="mb-1.5 block text-sm font-medium text-ink-soft">{t.reviewRating}</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer text-amber-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2">
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      required
                      checked={rating === n}
                      onChange={() => setRating(n)}
                      className="sr-only"
                      aria-label={`${n} ${t.reviewStars}`}
                    />
                    <Star aria-hidden className={`size-7 transition-colors ${n <= rating ? "fill-current" : "text-rule"}`} />
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <button
                type="submit"
                disabled={pending}
                className="cursor-pointer rounded-full border-2 border-ink px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-60"
              >
                {pending ? "…" : t.reviewSubmit}
              </button>
              <p aria-live="polite" className="mt-3 text-sm">
                {status === "ok" ? <span className="text-ink">{t.reviewOk}</span> : null}
                {status === "error" ? <span className="text-red-700 dark:text-red-400">{t.reviewError}</span> : null}
              </p>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {reviews.length === 0 ? (
            <p className="rounded-[28px] border-2 border-dashed border-rule px-5 py-14 text-center text-lg text-muted">
              {t.reviewEmpty}
            </p>
          ) : (
            <ul className="max-h-[40rem] columns-1 gap-4 overflow-y-auto pr-1 sm:columns-2">
              {reviews.map((review) => (
                <li
                  key={review.id}
                  className="mb-4 break-inside-avoid rounded-[24px] bg-card p-6 shadow-[0_18px_36px_-26px_rgb(18_22_58/0.45)] ring-1 ring-rule transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    {review.rating ? <Stars value={review.rating} label={`${review.rating} ${t.reviewStars}`} /> : <span />}
                    <Quote aria-hidden className="size-6 shrink-0 fill-current text-accent/25" />
                  </div>
                  <blockquote className="mt-3 text-base leading-7 text-ink">{review.comment}</blockquote>
                  <div className="mt-5 flex items-center gap-3 border-t border-rule pt-4">
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-base font-bold uppercase text-accent-deep"
                    >
                      {review.name.trim().charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{review.name}</p>
                      <p className="truncate text-sm text-muted">
                        {review.project} · {new Date(review.createdAt).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
