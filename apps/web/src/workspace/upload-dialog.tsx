import { useRef, useState } from 'react';
import { Check, FileUp, Trash2, Upload } from 'lucide-react';
import { Dialog } from '../components/dialog.js';
import type { DeskMaterial, MaterialKind } from './preview-data.js';

export function UploadDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onAdd(materials: DeskMaterial[]): void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [kind, setKind] = useState<MaterialKind>('Slides');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  function choose(incoming: FileList | File[]) {
    const next = Array.from(incoming);
    if (next.some((file) => !/\.(pdf|pptx|png|jpe?g)$/i.test(file.name))) {
      setError('Choose PDF, PPTX, PNG or JPG files. Remove other formats and try again.');
      return;
    }
    if (next.some((file) => file.size > 25 * 1024 * 1024)) {
      setError('Each file must be 25 MB or smaller. Choose a smaller file and try again.');
      return;
    }
    if (files.length + next.length > 10) {
      setError('Choose up to 10 files at a time. Remove a file before adding more.');
      return;
    }
    setError('');
    setFiles((previous) => [...previous, ...next]);
  }
  function close(value: boolean) {
    if (!value) {
      setFiles([]);
      setError('');
      setDragging(false);
    }
    onOpenChange(value);
  }
  return (
    <Dialog
      open={open}
      onOpenChange={close}
      title="Add course material"
      description="Preview the upload flow. Files stay on this device and are not uploaded or processed."
    >
      <div className="desk-field">
        <label htmlFor="material-kind">Source type</label>
        <select
          id="material-kind"
          value={kind}
          onChange={(e) => setKind(e.target.value as MaterialKind)}
        >
          <option>Slides</option>
          <option>Typed notes</option>
          <option>Handwritten notes</option>
        </select>
      </div>
      <input
        ref={input}
        type="file"
        multiple
        accept=".pdf,.pptx,.png,.jpg,.jpeg"
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose material files"
        onChange={(e) => {
          if (e.target.files) choose(e.target.files);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        className={`file-drop ${dragging ? 'dragging' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          choose(e.dataTransfer.files);
        }}
      >
        <span className="upload-paper">
          <FileUp size={30} strokeWidth={1.4} />
        </span>
        <strong>Drop your slides or notes here</strong>
        <span>or click to choose files</span>
        <small>PDF, PPTX, PNG, JPG · Up to 25 MB each</small>
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <ul className="chosen-files">
        {files.map((file, index) => (
          <li key={`${file.name}-${index}`}>
            <Check size={16} />
            <span>
              {file.name}
              <small>{(file.size / 1024).toFixed(1)} KB · On this device</small>
            </span>
            <button
              className="icon-button"
              aria-label={`Remove ${file.name}`}
              onClick={() => setFiles((previous) => previous.filter((_, i) => i !== index))}
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
      <div className="dialog-actions">
        <button className="quiet" onClick={() => close(false)}>
          Cancel
        </button>
        <button
          className="primary"
          disabled={!files.length}
          onClick={() => {
            onAdd(
              files.map((file) => ({
                id: crypto.randomUUID(),
                title: file.name,
                kind,
                pages: null,
                detail: `${(file.size / 1024).toFixed(1)} KB · Device-only preview`,
                sample: false,
              })),
            );
            close(false);
          }}
        >
          <Upload size={16} /> Add to preview{files.length ? ` (${files.length})` : ''}
        </button>
      </div>
    </Dialog>
  );
}
