import { useEffect, useRef, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import ReportForm from '../components/ReportForm.jsx';
import VisibilityModal from '../modals/VisibilityModal.jsx';
import ReviewReportModal from '../modals/ReviewReportModal.jsx';
import {
  INITIAL_NEW_REPORT,
  DEMO_PREFILLED_REPORT,
  validateNewReport,
  createMockSubmissionSummary,
} from '../data/mockReports.js';
import '../styles/mor-rep.css';

function revokeAttachmentUrls(items) {
  for (const item of items) {
    if (item.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
  }
}

/**
 * MOR-REP 10 · Nuevo aviso.
 * Integra los estados y modales 11A (Visibilidad), 11B (Archivos),
 * 12 (Revisar aviso) y 13 (Aviso recibido) con datos ficticios.
 */
export default function NewReportPage() {
  const [form, setForm] = useState(INITIAL_NEW_REPORT);
  const [errors, setErrors] = useState({});
  const [attachments, setAttachments] = useState([]);
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [reviewStep, setReviewStep] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState(null);

  const visibilityTriggerRef = useRef(null);
  const attachmentsRef = useRef(attachments);
  const submitTimerRef = useRef(null);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => {
    return () => {
      revokeAttachmentUrls(attachmentsRef.current);
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleAddFiles(newFiles) {
    setAttachments((prev) => [...prev, ...newFiles]);
  }

  function handleRemoveFile(fileId) {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === fileId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== fileId);
    });
  }

  function handleFillDemo() {
    setForm(DEMO_PREFILLED_REPORT);
    setErrors({});
  }

  function handleReset() {
    revokeAttachmentUrls(attachments);
    setForm(INITIAL_NEW_REPORT);
    setAttachments([]);
    setErrors({});
    setReviewStep(null);
  }

  function handleSubmitReview() {
    const validation = validateNewReport(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      const firstKey = Object.keys(validation.errors)[0];
      return firstKey;
    }

    setErrors({});
    setReviewStep('review');
    return null;
  }

  function handleConfirmSend() {
    setIsSubmitting(true);
    submitTimerRef.current = setTimeout(() => {
      const summary = createMockSubmissionSummary(form, attachments);
      setLastSubmission(summary);
      setIsSubmitting(false);
      setReviewStep('submitted');
    }, 250);
  }

  function handleCloseVisibility() {
    setVisibilityOpen(false);
    visibilityTriggerRef.current?.focus();
  }

  function handleCreateAnother() {
    handleReset();
  }

  return (
    <section className="mor-rep-page" aria-labelledby="mor-rep-new-title">
      <header className="mor-rep-header">
        <div>
          <span className="eyebrow">MOR-REP · 10</span>
          <h1 id="mor-rep-new-title">Nuevo aviso</h1>
          <p className="muted">
            Reporta una novedad del sector Jipiro. Los datos y envíos son ficticios en esta
            primera fase visual.
          </p>
        </div>
      </header>

      {lastSubmission && reviewStep !== 'submitted' && (
        <div className="mor-rep-success-banner" role="status">
          <CircleCheck size={20} aria-hidden="true" />
          <div>
            <strong>Último registro simulado: {lastSubmission.folio}</strong>
            <p>
              «{lastSubmission.title}» quedó registrado en modo demostración.
            </p>
          </div>
        </div>
      )}

      <ReportForm
        form={form}
        errors={errors}
        attachments={attachments}
        onFieldChange={handleFieldChange}
        onAddFiles={handleAddFiles}
        onRemoveFile={handleRemoveFile}
        onOpenVisibility={() => setVisibilityOpen(true)}
        onFillDemo={handleFillDemo}
        onReset={handleReset}
        onSubmitReview={handleSubmitReview}
        visibilityTriggerRef={visibilityTriggerRef}
      />

      <VisibilityModal
        open={visibilityOpen}
        value={form.visibilityId}
        onSelect={(visibilityId) => handleFieldChange('visibilityId', visibilityId)}
        onClose={handleCloseVisibility}
      />

      <ReviewReportModal
        step={reviewStep}
        form={form}
        attachments={attachments}
        submission={lastSubmission}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmSend}
        onClose={() => setReviewStep(null)}
        onCreateAnother={handleCreateAnother}
      />
    </section>
  );
}
