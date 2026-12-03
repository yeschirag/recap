import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, FileText } from 'lucide-react';
import { Dialog } from '../components/dialog.js';
import type { DeskMaterial } from './preview-data.js';

const pages = [
  {
    title: 'A way to narrow the search',
    body: 'Binary search finds a target in a sorted sequence. Compare the target with the middle item, then continue in the half that could still contain it.',
    note: 'Start with a sorted sequence. Repeatedly choose the middle item.',
  },
  {
    title: 'Half the space. One more step.',
    body: 'With constant-time indexed access, each comparison is a constant amount of work. After k comparisons, roughly n / 2ᵏ candidates remain. It takes about log₂(n) halvings to reach one candidate.',
    note: 'Worst-case search time: O(log n). Sorting is a separate operation.',
  },
  {
    title: 'Check the assumptions',
    body: 'The sequence must be sorted under the ordering used by the search. The usual time complexity also assumes that accessing the middle item takes constant time.',
    note: 'Ask what the algorithm needs before applying its complexity bound.',
  },
];

export function SourceDialog({
  material,
  initialPage,
  onClose,
}: {
  material: DeskMaterial | undefined;
  initialPage: number;
  onClose(): void;
}) {
  const [page, setPage] = useState(initialPage);
  useEffect(() => setPage(initialPage), [material?.id, initialPage]);
  const content = pages[(page - 1) % pages.length];
  const total = material?.pages ?? 1;
  return (
    <Dialog
      open={!!material}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={material?.title ?? 'Source preview'}
      description={
        material?.sample
          ? 'Authored interface sample. This is not an uploaded course document.'
          : 'Device-only file entry. Uploading and document rendering are not connected.'
      }
      wide
    >
      {material?.sample && material.kind !== 'Handwritten notes' && content ? (
        <>
          <div className="source-toolbar">
            <span>
              <FileText size={15} />
              {material.kind} · Sample
            </span>
            <span>
              Page {page} of {total}
            </span>
          </div>
          <article className="sample-page">
            <div className="page-running-head">
              <span>Programming fundamentals</span>
              <span>Recap sample</span>
            </div>
            <h2>{content.title}</h2>
            <p>{content.body}</p>
            <div className="sample-sequence" aria-label="Example sorted sequence">
              {[2, 5, 8, 12, 16, 23, 38].map((value, i) => (
                <span className={i === 3 ? 'sequence-middle' : ''} key={value}>
                  {value}
                </span>
              ))}
            </div>
            <p className="page-callout">{content.note}</p>
            <div className="page-running-foot">
              <span>Study pack · UI preview</span>
              <span>{page}</span>
            </div>
          </article>
          <div className="source-pagination">
            <button
              className="quiet"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              <ArrowLeft size={16} />
              Previous page
            </button>
            <span aria-live="polite">
              {page} / {total}
            </span>
            <button
              className="quiet"
              disabled={page >= total}
              onClick={() => setPage((value) => value + 1)}
            >
              Next page
              <ArrowRight size={16} />
            </button>
          </div>
        </>
      ) : (
        <div className="desk-empty">
          <BookOpen size={32} />
          <h2>
            {material?.sample
              ? 'A place for handwritten notes.'
              : 'Your file is on the preview list.'}
          </h2>
          <p>
            {material?.sample
              ? 'This entry shows how handwritten sources will sit alongside slides. No note image or transcription is available in this sample.'
              : 'Only the filename, size and source type were added to this screen. No file content was sent, stored or processed. Close this preview to return to the library.'}
          </p>
        </div>
      )}
    </Dialog>
  );
}
