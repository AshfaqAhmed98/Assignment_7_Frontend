"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Bot, LoaderCircle, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-token";
import { authClient } from "@/lib/auth-client";
import { useSitePreferences } from "@/components/site-preferences-provider";

type Message = {
  role: "user" | "assistant";
  text: string;
};

const suggestedQuestions = [
  "I need 10 kg of mango around Dhaka.",
  "Which open harvests are available this month?",
  "How should I store fresh tomatoes?",
];

function getResponseMessage(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null || !("message" in payload)) {
    return null;
  }
  return typeof payload.message === "string" ? payload.message : null;
}

function getAnswer(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null || !("answer" in payload)) {
    return null;
  }
  return typeof payload.answer === "string" && payload.answer.trim()
    ? payload.answer.trim()
    : null;
}

export function HarvestAssistant() {
  const { t } = useSitePreferences();
  const { data: session, isPending } = authClient.useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || isSending) return;

    const nextMessages = [...messages, { role: "user" as const, text }].slice(-8);
    setMessages(nextMessages);
    setQuestion("");
    setError(null);
    setIsSending(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await authenticatedFetch("/api/ai/harvest-assistant", {
        method: "POST",
        credentials: "include",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        throw new Error(
          getResponseMessage(payload) ??
            "The Harvest Assistant could not answer right now. Please try again soon.",
        );
      }

      const answer = getAnswer(payload);
      if (!answer) {
        throw new Error("The Harvest Assistant returned an empty reply. Please try again.");
      }
      setMessages((current) =>
        [...current, { role: "assistant" as const, text: answer }].slice(-8),
      );
    } catch (requestError: unknown) {
      if (requestError instanceof DOMException && requestError.name === "AbortError") {
        const message = "The Harvest Assistant took too long to respond. Please try again.";
        setError(message);
        toast.error(message);
        return;
      }
      const message =
        requestError instanceof Error
          ? requestError.message
          : "The Harvest Assistant could not answer right now. Please try again soon.";
      setError(message);
      toast.error(message);
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[radial-gradient(ellipse_at_80%_10%,rgba(196,220,150,0.24),transparent_35%),#fbfaf5] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <header className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-emerald-900 shadow-sm">
            <Sparkles aria-hidden="true" size={15} />
            {t("Gemini-powered buyer help")}
          </span>
          <h1 className="kh-page-heading mt-5">
            {t("Harvest Assistant")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
            {t("Ask about open harvests, quantities, districts, prices, or simple storage tips. Answers about availability use current KrishiHaat listings.")}
          </p>
        </header>

        <section
          aria-label="Harvest Assistant chat"
          className="mt-8 overflow-hidden rounded-[28px] border border-emerald-950/10 bg-white shadow-[0_24px_70px_-42px_rgba(18,68,46,0.45)] dark:border-[#35443a] dark:bg-[#182019]"
        >
          <div className="flex items-center gap-3 border-b border-stone-100 bg-[#fffdf8] px-5 py-4 sm:px-7">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
              <Bot aria-hidden="true" size={23} />
            </span>
            <div>
              <h2 className="font-bold text-emerald-950">{t("Ask about this season's harvest")}</h2>
              <p className="text-xs text-stone-500">{t("A KrishiHaat buyer assistant")}</p>
            </div>
          </div>

          <div className="min-h-72 space-y-4 px-4 py-5 sm:px-7 sm:py-7" aria-live="polite">
            {isPending ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-600">
                <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
                {t("Checking your sign-in…")}
              </div>
            ) : !session ? (
              <div className="mx-auto max-w-md py-12 text-center">
                <h3 className="text-lg font-bold text-emerald-950">{t("Sign in as a buyer to chat")}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  {t("The assistant uses current harvest listings to help with buyer questions.")}
                </p>
                <Link
                  href="/login?callbackUrl=%2Fassistant"
                  className="kh-button-primary mt-5"
                >
                  {t("Sign in")}
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </div>
            ) : (
              <>
                {messages.length === 0 ? (
                  <div className="max-w-2xl">
                    <div className="rounded-2xl rounded-tl-md bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950">
                      {t("Hi! Tell me what you're looking for and I'll check the current open harvests for you.")}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {suggestedQuestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setQuestion(suggestion)}
                          className="rounded-full border border-emerald-900/15 bg-white px-3 py-2 text-left text-xs font-medium text-emerald-900 transition hover:border-emerald-700 hover:bg-emerald-50"
                        >
                          {t(suggestion)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={`${message.role}-${index}`}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <p
                        className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[80%] ${
                          message.role === "user"
                            ? "rounded-br-md bg-emerald-800 text-white"
                            : "rounded-bl-md bg-emerald-50 text-emerald-950"
                        }`}
                      >
                        {message.text}
                      </p>
                    </div>
                  ))
                )}

                {isSending && (
                  <div className="flex items-center gap-2 text-sm text-stone-500" role="status">
                    <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
                    {t("Checking current harvests…")}
                  </div>
                )}
              </>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </p>
            )}
          </div>

          {session && !isPending && (
            <form onSubmit={handleSubmit} className="border-t border-stone-100 bg-[#fffdf8] p-4 sm:p-5">
              <label htmlFor="assistant-question" className="sr-only">
                {t("Ask the Harvest Assistant")}
              </label>
              <div className="flex items-end gap-3">
                <textarea
                  id="assistant-question"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder={t("What are you looking for?")}
                  className="min-h-12 flex-1 resize-y rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700/15"
                  disabled={isSending}
                />
                <button
                  type="submit"
                  disabled={isSending || question.trim().length < 1}
                  className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-white shadow-sm transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-300 dark:disabled:bg-[#46564c] dark:disabled:text-[#edf4ef]"
                  aria-label={t("Send question")}
                >
                  {isSending ? (
                    <LoaderCircle aria-hidden="true" size={19} className="animate-spin" />
                  ) : (
                    <Send aria-hidden="true" size={19} />
                  )}
                </button>
              </div>
              <p className="mt-2 text-right text-xs text-stone-500">{question.length}/500</p>
            </form>
          )}
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-stone-500">
          {t("AI suggestions are based on current listings. Confirm availability and details on the")}{" "}
          <Link href="/batches" className="font-semibold text-emerald-800 underline underline-offset-2">
            {t("harvest batches page")}
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
