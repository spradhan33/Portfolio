import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  GitBranch,
  Link2,
  Mail,
  Send,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ScrollWriteHeading } from '../components/ScrollWrite'
import { SocialLinks } from '../components/SocialLinks'
import { CONTACT_CONTENT } from '../data/contact'

interface FormValues {
  name: string
  email: string
  subject: string
  message: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).'
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (values.subject.trim().length < 3) {
    errors.subject = 'Please enter a short subject (at least 3 characters).'
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Please write a message (at least 10 characters).'
  }

  return errors
}

function buildMailtoDraft(values: FormValues): string {
  const subject = encodeURIComponent(values.subject.trim())
  const body = encodeURIComponent(
    `Hi Satyabrata,\n\n${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`,
  )
  return `mailto:${CONTACT_CONTENT.email}?subject=${subject}&body=${body}`
}

export function ContactSection() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [validatedSubmission, setValidatedSubmission] =
    useState<FormValues | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target
    const field = name as keyof FormValues

    setValues((prev) => ({ ...prev, [field]: value }))
    setValidatedSubmission(null)

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateForm(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setValidatedSubmission(null)
      return
    }

    // Frontend validation succeeded; no backend/form service is configured yet.
    setValidatedSubmission({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    })
  }

  async function handleCopyEmail() {
    setCopyError(false)

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CONTACT_CONTENT.email)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = CONTACT_CONTENT.email
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        const success = document.execCommand('copy')
        document.body.removeChild(textarea)
        if (!success) throw new Error('Copy command failed')
      }

      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 2200)
    } catch {
      setCopyError(true)
    }
  }

  const inputBaseClass =
    'mt-2 w-full rounded-xl border bg-paper/90 px-4 py-3 font-sans text-sm text-charcoal placeholder:text-muted/70 transition-colors duration-200 motion-reduce:transition-none focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ink/30'

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-border"
    >
      <div className="container-editorial py-20 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left column: invitation + validated contact form */}
          <div className="min-w-0 lg:col-span-7">
            <p className="inline-flex items-center gap-2.5 font-hand text-2xl leading-none text-ink">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>{CONTACT_CONTENT.eyebrow}</span>
            </p>

            <ScrollWriteHeading
              id="contact-heading"
              order={4}
              className="mt-4 font-serif text-[clamp(2.25rem,4.6vw,3.75rem)] font-normal leading-[1.06] tracking-[-0.02em] text-charcoal"
              lines={[
                [{ text: 'Have something', color: 'charcoal' }],
                [
                  {
                    text: 'in mind',
                    italic: true,
                    color: 'ink',
                    underline: true,
                  },
                  { text: '?', color: 'charcoal' },
                ],
              ]}
            />

            <p className="mt-4 max-w-[58ch] font-sans text-base leading-[1.7] text-muted sm:text-[1.0625rem]">
              {CONTACT_CONTENT.paragraph}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-9 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Name */}
                <div className="min-w-0">
                  <label
                    htmlFor="contact-name"
                    className="block font-sans text-xs font-medium tracking-[0.04em] text-charcoal"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? 'contact-name-error' : undefined
                    }
                    className={`${inputBaseClass} ${
                      errors.name ? 'border-accent' : 'border-border'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-1.5 font-sans text-xs text-accent"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="min-w-0">
                  <label
                    htmlFor="contact-email"
                    className="block font-sans text-xs font-medium tracking-[0.04em] text-charcoal"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? 'contact-email-error' : undefined
                    }
                    className={`${inputBaseClass} ${
                      errors.email ? 'border-accent' : 'border-border'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1.5 font-sans text-xs text-accent"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div className="min-w-0">
                <label
                  htmlFor="contact-subject"
                  className="block font-sans text-xs font-medium tracking-[0.04em] text-charcoal"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={values.subject}
                  onChange={handleChange}
                  placeholder="What would you like to discuss?"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? 'contact-subject-error' : undefined
                  }
                  className={`${inputBaseClass} ${
                    errors.subject ? 'border-accent' : 'border-border'
                  }`}
                />
                {errors.subject && (
                  <p
                    id="contact-subject-error"
                    role="alert"
                    className="mt-1.5 font-sans text-xs text-accent"
                  >
                    {errors.subject}
                  </p>
                )}
              </div>

              {/* Message */}
              <div className="min-w-0">
                <label
                  htmlFor="contact-message"
                  className="block font-sans text-xs font-medium tracking-[0.04em] text-charcoal"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={handleChange}
                  placeholder="Share a quick note about your idea, question, or opportunity..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? 'contact-message-error' : undefined
                  }
                  className={`${inputBaseClass} resize-y ${
                    errors.message ? 'border-accent' : 'border-border'
                  }`}
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-1.5 font-sans text-xs text-accent"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Submit button */}
              <div className="pt-1">
                <button type="submit" className="btn btn-primary">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </div>

              {/* Honest email-handoff notice — never fakes delivery */}
              {validatedSubmission && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-ink/25 bg-ink/[0.035] p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-2 font-sans text-sm leading-relaxed text-charcoal">
                      <p className="font-medium text-ink">
                        Ready to send via email
                      </p>
                      <p className="text-muted">
                        Your message has not been sent yet. Open the draft below
                        in your email app to send it directly.
                      </p>
                      <a
                        href={buildMailtoDraft(validatedSubmission)}
                        className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-ink/35 underline-offset-4 transition-colors hover:text-charcoal"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open draft in your email app</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Right notebook column: direct contact details + handwritten closing note */}
          <div className="min-w-0 lg:col-span-5 lg:border-l lg:border-border/80 lg:pl-10 lg:pt-2">
            <div className="border-t border-border pt-6 lg:border-t-0 lg:pt-0">
              <p className="font-sans text-xs font-medium tracking-[0.06em] text-ink/80">
                Direct Contact
              </p>

              <ul className="mt-5 divide-y divide-border/70 border-y border-border/70">
                {/* Email + copy button */}
                <li className="py-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-sans text-xs text-muted">
                      <Mail className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                      <span>Email</span>
                    </span>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={
                        copied ? 'Email address copied' : 'Copy email address'
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-paper px-3 py-1 font-sans text-xs font-medium text-charcoal transition-colors duration-200 motion-reduce:transition-none hover:border-ink hover:text-ink"
                    >
                      {copied ? (
                        <>
                          <Check
                            className="h-3 w-3 text-ink"
                            aria-hidden="true"
                          />
                          <span className="text-ink">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={`mailto:${CONTACT_CONTENT.email}`}
                    className="mt-2 block break-all font-sans text-sm font-medium text-charcoal underline decoration-border underline-offset-4 transition-colors duration-200 motion-reduce:transition-none hover:text-ink hover:decoration-ink sm:text-[0.95rem]"
                  >
                    {CONTACT_CONTENT.email}
                  </a>

                  {copied && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="mt-1.5 font-hand text-lg leading-none text-ink"
                    >
                      Email copied to clipboard.
                    </p>
                  )}

                  {copyError && (
                    <p
                      role="alert"
                      className="mt-1.5 font-sans text-xs text-accent"
                    >
                      Could not copy automatically — please use the email link
                      above.
                    </p>
                  )}
                </li>

                {/* LinkedIn */}
                <li className="py-5">
                  <span className="inline-flex items-center gap-2 font-sans text-xs text-muted">
                    <Link2 className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </span>
                  <a
                    href={CONTACT_CONTENT.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-between gap-2 font-sans text-sm font-medium text-charcoal transition-colors duration-200 motion-reduce:transition-none hover:text-ink sm:text-[0.95rem]"
                  >
                    <span className="break-all">
                      {CONTACT_CONTENT.linkedinLabel}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink/70"
                      aria-hidden="true"
                    />
                  </a>
                </li>

                {/* GitHub */}
                <li className="py-5">
                  <span className="inline-flex items-center gap-2 font-sans text-xs text-muted">
                    <GitBranch
                      className="h-3.5 w-3.5 text-ink"
                      aria-hidden="true"
                    />
                    <span>GitHub</span>
                  </span>
                  <a
                    href={CONTACT_CONTENT.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-between gap-2 font-sans text-sm font-medium text-charcoal transition-colors duration-200 motion-reduce:transition-none hover:text-ink sm:text-[0.95rem]"
                  >
                    <span className="break-all">
                      {CONTACT_CONTENT.githubLabel}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink/70"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              </ul>
            </div>

            {/* Animated brand social links */}
            <div className="mt-7">
              <p className="font-sans text-xs font-medium tracking-[0.06em] text-muted">
                Elsewhere
              </p>
              <SocialLinks variant="contact" className="mt-3" />
            </div>

            {/* Handwritten closing note */}
            <p className="mt-9 font-hand text-2xl leading-snug text-ink sm:text-[1.7rem]">
              &ldquo;{CONTACT_CONTENT.closingNote}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
