import { useId, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, FileText, Trash2, Paperclip } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import {
  MAX_EVIDENCE_FILES,
  MAX_EVIDENCE_SIZE_MB,
  validateEvidenceFile,
  formatFileSize,
} from '../data/mockReports.js';

/**
 * Componente visual para adjuntar archivos de evidencia (estado 11B · Archivos).
 * Opera únicamente con estado local y vistas previas simuladas en fase 1.
 */
export default function EvidenceUploader({ attachments, onAddFiles, onRemoveFile }) {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  function processFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const accepted = [];
    let firstError = '';
    let projectedCount = attachments.length;

    for (const file of incoming) {
      const check = validateEvidenceFile(file, projectedCount);
      if (!check.ok) {
        if (!firstError) firstError = check.error;
        continue;
      }

      const isImage = file.type.startsWith('image/');
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        previewUrl: isImage ? URL.createObjectURL(file) : null,
        isDemoSample: false,
      });
      projectedCount += 1;
    }

    setUploadError(firstError);
    if (accepted.length > 0) {
      onAddFiles(accepted);
    }
  }

  function handleInputChange(event) {
    processFiles(event.target.files);
    event.target.value = '';
  }

  function handleAddDemoSample() {
    if (attachments.length >= MAX_EVIDENCE_FILES) {
      setUploadError(`Solo puedes adjuntar hasta ${MAX_EVIDENCE_FILES} archivos por aviso.`);
      return;
    }

    setUploadError('');
    const index = attachments.length + 1;
    onAddFiles([
      {
        id: `demo-file-${Date.now()}-${index}`,
        name: `evidencia-jipiro-${index}.jpg`,
        size: 384 * 1024,
        type: 'image/jpeg',
        previewUrl: null,
        isDemoSample: true,
      },
    ]);
  }

  return (
    <section className="mor-rep-uploader" aria-labelledby={`${inputId}-heading`}>
      <div className="mor-rep-uploader-header">
        <div>
          <h3 id={`${inputId}-heading`}>Evidencia fotográfica o documental (11B)</h3>
          <p className="mor-rep-hint">
            Opcional. Hasta {MAX_EVIDENCE_FILES} archivos (JPG, PNG, WEBP, MP4 o PDF; máx.{' '}
            {MAX_EVIDENCE_SIZE_MB} MB c/u). No se suben a ningún servidor en esta fase.
          </p>
        </div>

        <span className="mor-rep-counter" aria-live="polite">
          {attachments.length} / {MAX_EVIDENCE_FILES}
        </span>
      </div>

      <div className="mor-rep-dropzone">
        <Upload size={26} aria-hidden="true" />
        <p>
          <strong>Adjunta fotos o documentos de respaldo</strong>
        </p>
        <div className="mor-rep-dropzone-actions">
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
            className="mor-rep-file-input"
            onChange={handleInputChange}
          />
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={attachments.length >= MAX_EVIDENCE_FILES}
          >
            <Paperclip size={18} aria-hidden="true" />
            Seleccionar archivos
          </Button>
          <Button
            variant="secondary"
            onClick={handleAddDemoSample}
            disabled={attachments.length >= MAX_EVIDENCE_FILES}
          >
            <ImageIcon size={18} aria-hidden="true" />
            Agregar archivo ficticio
          </Button>
        </div>
      </div>

      {uploadError && (
        <p className="error-text mor-rep-upload-error" role="alert">
          {uploadError}
        </p>
      )}

      {attachments.length === 0 ? (
        <p className="mor-rep-empty-files">
          Aún no has adjuntado evidencias. Puedes continuar sin archivos o añadir uno de ejemplo.
        </p>
      ) : (
        <ul className="mor-rep-file-list" aria-label="Archivos adjuntos">
          {attachments.map((file) => {
            const isImage = file.type.startsWith('image/');
            return (
              <li key={file.id} className="mor-rep-file-item">
                <div className="mor-rep-file-thumb" aria-hidden="true">
                  {file.previewUrl ? (
                    <img src={file.previewUrl} alt="" />
                  ) : isImage ? (
                    <ImageIcon size={22} />
                  ) : (
                    <FileText size={22} />
                  )}
                </div>

                <div className="mor-rep-file-meta">
                  <strong>{file.name}</strong>
                  <small>
                    {formatFileSize(file.size)}
                    {file.isDemoSample ? ' · Archivo de demostración' : ''}
                  </small>
                </div>

                <button
                  type="button"
                  className="mor-rep-file-remove"
                  aria-label={`Quitar archivo ${file.name}`}
                  onClick={() => onRemoveFile(file.id)}
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
