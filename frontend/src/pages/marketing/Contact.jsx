import { useState } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useSubmitContactRequestMutation } from '../../api/marketingApi.js';
import { FilmBand } from '../../components/marketing/FilmBand.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { cn } from '../../components/ui/cn.js';
import { filmById } from '../../data/films.js';

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' });
  const [submit, { isLoading, isSuccess, error }] = useSubmitContactRequestMutation();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await submit(form).unwrap();
  }

  return (
    <>
      <PageHero
        // As tall as the form, and aligned to its top, so nothing jumps when an
        // error or the confirmation changes the card's height.
        className="lg:min-h-[666px] lg:[&>div]:items-start"
        eyebrow="Contact"
        title="Talk to us."
        sub="Use this form to ask about a plan, a bulk credit package, or whether DataPit fits your workflow. We'll reply by email."
        aside={
          <div
            id="contact-form"
            className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-8"
          >
            {isSuccess ? (
              <div role="status" className="flex items-start gap-4 py-4">
                <CircleCheck className="mt-0.5 h-7 w-7 shrink-0 text-success" aria-hidden="true" />
                <div className="min-w-0">
                  <h2 className="text-card text-text">Message sent</h2>
                  <p className="mt-2 break-words text-base leading-relaxed text-text-muted">
                    Thanks — we&apos;ll reply to {form.email} shortly.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field
                    label="Name"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={update('name')}
                  />
                  <Field
                    label="Work email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={update('email')}
                  />
                </div>
                <Field
                  label="Company"
                  autoComplete="organization"
                  value={form.company}
                  onChange={update('company')}
                />
                <Field
                  label="Message"
                  as="textarea"
                  required
                  rows={5}
                  value={form.message}
                  onChange={update('message')}
                />

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2.5 text-[15px] leading-relaxed text-danger"
                  >
                    <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      {error.data?.error?.message || 'Something went wrong — please try again.'}
                    </span>
                  </p>
                )}

                <Button
                  type="submit"
                  variant="hero"
                  size="xl"
                  loading={isLoading}
                  className="w-full sm:w-auto sm:self-start"
                >
                  {isLoading ? 'Sending…' : 'Send message'}
                </Button>
              </form>
            )}
          </div>
        }
      />
      <FilmBand
        film={filmById('contact')}
        title="Not sure what to write?"
        sub="One question is enough. Here's one."
      />
    </>
  );
}

function Field({ label, as: Control = 'input', ...props }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-medium text-text">
      {label}
      <Control
        {...props}
        className={cn(
          'w-full rounded-md border border-control-border bg-surface-elevated px-3.5 text-base font-normal text-text',
          Control === 'textarea' ? 'min-h-[132px] resize-y py-2.5 leading-relaxed' : 'h-12',
        )}
      />
    </label>
  );
}
