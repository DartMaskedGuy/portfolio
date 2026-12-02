"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { useState } from "react";
import { site, socials } from "@/content/site";
import { EASE, cn } from "@/lib/utils";
import { Magnetic, Reveal, SectionLabel, SplitText } from "@/components/ui/motion-primitives";
import { socialIcon } from "@/components/ui/icons";

export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden py-28 md:py-40">
      <div
        aria-hidden
        className="aurora aurora-a left-1/2 top-1/3 -z-10 h-[40vmax] w-[60vmax] -translate-x-1/2 bg-[radial-gradient(circle,rgba(15,122,214,0.35),transparent_60%)]"
      />
      <div className="container-x">
        <SectionLabel index="05">Contact</SectionLabel>
        <h2 className="max-w-4xl text-balance text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
          <SplitText
            text="Building something real-time? Let's talk."
              accentWords={["real-time?"]}
          />
        </h2>
        <Reveal delay={0.15}>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-fg-muted md:text-lg">
            Open to Flutter roles, fintech and real-time architecture work, and early conversations around AI
            and XR products. I usually reply within a day.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <EmailCopy />
            <ul className="mt-10 border-t border-line">
              {socials
                .filter((s) => s.key !== "email")
                .map((s, i) => {
                  const Icon = socialIcon[s.key];
                  return (
                    <Reveal as="li" key={s.key} delay={i * 0.05} y={16}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between border-b border-line py-5 transition-colors"
                      >
                        <span className="flex items-center gap-4">
                          <Icon className="size-5 text-fg-muted transition-colors group-hover:text-accent" />
                          <span className="text-lg font-medium transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                            {s.label}
                          </span>
                        </span>
                        <span className="flex items-center gap-3 text-sm text-fg-subtle">
                          <span className="hidden sm:inline">{s.value}</span>
                          <span className="relative grid size-8 place-items-center overflow-hidden rounded-full border border-line transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                            <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-6 group-hover:translate-x-6" />
                            <ArrowUpRight className="absolute size-4 -translate-x-6 translate-y-6 transition-transform duration-500 group-hover:translate-x-0 group-hover:translate-y-0" />
                          </span>
                        </span>
                      </a>
                    </Reveal>
                  );
                })}
            </ul>
          </div>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function EmailCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <Reveal className="flex flex-wrap items-center gap-3">
      <a
        href={`mailto:${site.email}`}
        className="group relative text-[clamp(1.25rem,3vw,2rem)] font-medium tracking-tight"
      >
        {site.email}
        <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100" />
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-fg/40 hover:text-fg"
        aria-label="Copy email address"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "y" : "n"}
            className="inline-flex items-center gap-1.5"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </motion.span>
        </AnimatePresence>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </Reveal>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const buildPayload = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const subject = `Portfolio enquiry from ${name || "Visitor"}`;
    const body = `${message}\n\n— ${name}${email ? ` (${email})` : ""}`;
    return { subject, body };
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { subject, body } = buildPayload(e.currentTarget);
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const onCopyMessage = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const form = e.currentTarget.form;
    if (!form) return;
    const { subject, body } = buildPayload(form);
    try {
      await navigator.clipboard.writeText(`To: ${site.email}\nSubject: ${subject}\n\n${body}`);
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2200);
    } catch {
      // Fallback: focus mailto
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="relative rounded-[2rem] border border-line-strong bg-surface/50 p-6 backdrop-blur-xl sm:p-8 md:p-10"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" name="name" autoComplete="name" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="mt-6">
        <Field label="Tell me about your project" name="message" textarea required />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-fg-subtle" aria-live="polite">
          {copiedMsg
            ? "Message & email copied to clipboard."
            : sent
              ? "Opening your email app… Or copy the message if nothing opened."
              : "Opens your email app, or copy the message directly."}
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCopyMessage}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-[var(--glass)] px-4 py-3 text-xs font-medium text-fg-muted transition-colors hover:border-fg/40 hover:text-fg"
          >
            {copiedMsg ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            {copiedMsg ? "Copied" : "Copy message"}
          </button>
          <Magnetic strength={0.3}>
            <button
              type="submit"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink"
            >
              <span className="absolute inset-0 -translate-x-full bg-fg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0" />
              <span className="relative transition-colors duration-500 group-hover:text-bg">Send message</span>
              <Send className="relative size-4 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-1 group-hover:text-bg" />
            </button>
          </Magnetic>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  textarea,
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  autoComplete?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(false);
  const raised = focused || filled;
  const id = `field-${name}`;
  const common = {
    id,
    name,
    required,
    autoComplete,
    onFocus: () => setFocused(true),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFilled(e.target.value.length > 0),
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFocused(false);
      setFilled(e.target.value.length > 0);
    },
    className:
      "peer w-full resize-none border-0 border-b border-line-strong bg-transparent pb-3 pt-6 text-base text-fg outline-none transition-colors focus:border-accent focus-visible:outline-none",
  };

  return (
    <div className="relative">
      <motion.label
        htmlFor={id}
        className={cn("pointer-events-none absolute left-0 origin-left text-fg-subtle", focused && "text-accent")}
        animate={raised ? { y: 0, scale: 0.78 } : { y: 22, scale: 1 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        {label}
      </motion.label>
      {textarea ? <textarea rows={4} {...common} /> : <input type={type} {...common} />}
      <motion.span
        aria-hidden
        className="absolute bottom-0 left-0 h-px w-full origin-left bg-accent"
        initial={false}
        animate={{ scaleX: focused ? 1 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      />
    </div>
  );
}
