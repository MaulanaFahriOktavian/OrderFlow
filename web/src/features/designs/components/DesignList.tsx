import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Check, MessageSquare, FileImage, Download, Eye } from 'lucide-react';
import { designApi } from '../api/designApi';
import { fileApi } from '@shared/api/fileApi';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { Badge } from '@shared/components/ui/Badge';
import { FileUpload } from '@shared/components/ui/FileUpload';
import { useToast } from '@shared/components/ui/Toast';
import { formatDateTime } from '@shared/lib/formatters';
import type { DesignFile } from '../api/designTypes';

interface DesignListProps {
  orderId: string;
}

function AuthenticatedMedia({
  fileId,
  alt,
  type,
  className,
}: {
  fileId: string;
  alt: string;
  type: 'image' | 'pdf';
  className?: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let currentUrl: string | null = null;

    fileApi
      .fetchBlobUrl(fileId)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        currentUrl = url;
        setBlobUrl(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [fileId]);

  if (failed) {
    return <FileImage className="w-8 h-8 text-slate-400" />;
  }

  if (!blobUrl) {
    return <div className="w-full h-full bg-slate-100 animate-pulse" />;
  }

  if (type === 'pdf') {
    return <iframe src={blobUrl} title={alt} className={className} />;
  }

  return <img src={blobUrl} alt={alt} className={className} />;
}

export function DesignList({ orderId }: DesignListProps) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [revisionOpen, setRevisionOpen] = useState<DesignFile | null>(null);
  const [revisionsHistoryFor, setRevisionsHistoryFor] = useState<DesignFile | null>(null);
  const [previewOpen, setPreviewOpen] = useState<DesignFile | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadNotes, setUploadNotes] = useState('');
  const [revisionMessage, setRevisionMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const { data: designs, isLoading } = useQuery({
    queryKey: ['designs', orderId],
    queryFn: () => designApi.list(orderId),
  });

  const { data: revisionHistory, isLoading: isRevisionsLoading } = useQuery({
    queryKey: ['design-revisions', revisionsHistoryFor?.id],
    queryFn: () => designApi.revisions(revisionsHistoryFor!.id),
    enabled: !!revisionsHistoryFor,
  });

  const uploadMutation = useMutation({
    mutationFn: () => designApi.upload(orderId, selectedFile!, uploadNotes, setUploadProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs', orderId] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      setUploadOpen(false);
      setSelectedFile(null);
      setUploadNotes('');
      setUploadProgress(0);
      toast.success('Desain berhasil diupload');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? error.response?.data?.message ?? 'Gagal upload desain';
      setUploadProgress(0);
      toast.error('Gagal upload', message);
    },
  });

  const submitMutation = useMutation({
    mutationFn: designApi.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs', orderId] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success('Desain di-submit untuk review');
    },
  });

  const approveMutation = useMutation({
    mutationFn: designApi.approve,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs', orderId] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success('Desain disetujui');
    },
  });

  const revisionMutation = useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      designApi.requestRevision(id, message),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs', orderId] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['design-revisions'] });
      setRevisionOpen(null);
      setRevisionMessage('');
      toast.success('Revisi diminta');
    },
  });

  const getStatusVariant = (status: string) => {
    const map: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
      draft: 'default',
      submitted: 'primary',
      revision_requested: 'warning',
      approved: 'success',
    };
    return map[status] ?? 'default';
  };

  if (isLoading) {
    return <div className="text-sm text-slate-500">Memuat desain...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">Desain</h2>
        <Button size="sm" onClick={() => setUploadOpen(true)}>
          <Upload className="w-4 h-4" />
          Upload Desain
        </Button>
      </div>

      {!designs || designs.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-slate-200 rounded-lg">
          <FileImage className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">Belum ada desain diupload</p>
        </div>
      ) : (
        <div className="space-y-3">
          {designs.map((design) => (
            <div
              key={design.id}
              className="border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-16 h-16 bg-slate-100 rounded-md flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {design.file.is_image ? (
                      <AuthenticatedMedia
                        fileId={design.file.id}
                        alt={design.file.name}
                        type="image"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileImage className="w-8 h-8 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-slate-900">
                        Versi {design.version}
                      </span>
                      <Badge variant={getStatusVariant(design.status)}>
                        {design.status_label}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-600 truncate">
                      {design.file.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {design.file.human_size} • Upload oleh {design.uploaded_by.name} •{' '}
                      {formatDateTime(design.created_at)}
                    </div>
                    {design.notes && (
                      <div className="text-xs text-slate-500 mt-1 italic">
                        "{design.notes}"
                      </div>
                    )}
                    {design.revisions_count > 0 && (
                      <button
                        type="button"
                        onClick={() => setRevisionsHistoryFor(design)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium mt-1 inline-flex items-center gap-1"
                      >
                        <MessageSquare className="w-3 h-3" />
                        {design.revisions_count} revisi (lihat riwayat)
                      </button>
                    )}
                    {design.approved_by && (
                      <div className="text-xs text-emerald-600 mt-1">
                        ✓ Disetujui oleh {design.approved_by.name}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(design)}
                    className="p-2 hover:bg-slate-100 rounded"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4 text-slate-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      fileApi.download(design.file.id, design.file.name).catch(() => {
                        toast.error('Gagal mengunduh file');
                      })
                    }
                    className="p-2 hover:bg-slate-100 rounded"
                    title="Download"
                  >
                    <Download className="w-4 h-4 text-slate-600" />
                  </button>

                  {design.status === 'draft' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => submitMutation.mutate(design.id)}
                      disabled={submitMutation.isPending}
                    >
                      Submit
                    </Button>
                  )}

                  {design.status === 'submitted' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => approveMutation.mutate(design.id)}
                        disabled={approveMutation.isPending}
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setRevisionOpen(design)}
                      >
                        <MessageSquare className="w-4 h-4" />
                        Revisi
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={uploadOpen}
        onClose={() => {
          setUploadOpen(false);
          setSelectedFile(null);
          setUploadNotes('');
          setUploadProgress(0);
        }}
        title="Upload Desain"
      >
        <div className="space-y-4">
          <FileUpload
            onFileSelect={setSelectedFile}
            accept="image/*,application/pdf,.ai,.psd,.zip"
            label="File Desain"
          />

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Catatan (opsional)
            </label>
            <textarea
              value={uploadNotes}
              onChange={(e) => setUploadNotes(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              rows={2}
              placeholder="Catatan tentang desain ini..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setUploadOpen(false);
                setSelectedFile(null);
                setUploadNotes('');
                setUploadProgress(0);
              }}
            >
              Batal
            </Button>
            <Button
              onClick={() => uploadMutation.mutate()}
              disabled={!selectedFile || uploadMutation.isPending}
            >
              {uploadMutation.isPending ? 'Mengupload...' : 'Upload'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Request Revision Modal */}
      <Modal
        isOpen={!!revisionOpen}
        onClose={() => {
          setRevisionOpen(null);
          setRevisionMessage('');
        }}
        title="Minta Revisi"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Jelaskan revisi yang diperlukan untuk desain versi {revisionOpen?.version}:
          </p>

          <textarea
            value={revisionMessage}
            onChange={(e) => setRevisionMessage(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
            rows={4}
            placeholder="Contoh: Tolong ubah warna background menjadi biru, dan perbesar logo..."
          />

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setRevisionOpen(null);
                setRevisionMessage('');
              }}
            >
              Batal
            </Button>
            <Button
              onClick={() =>
                revisionOpen &&
                revisionMutation.mutate({
                  id: revisionOpen.id,
                  message: revisionMessage,
                })
              }
              disabled={!revisionMessage.trim() || revisionMutation.isPending}
            >
              {revisionMutation.isPending ? 'Mengirim...' : 'Kirim Permintaan Revisi'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Revision History Modal */}
      <Modal
        isOpen={!!revisionsHistoryFor}
        onClose={() => setRevisionsHistoryFor(null)}
        title={`Riwayat Revisi - Versi ${revisionsHistoryFor?.version}`}
      >
        <div className="space-y-3">
          {isRevisionsLoading ? (
            <div className="text-sm text-slate-500">Memuat riwayat revisi...</div>
          ) : !revisionHistory || revisionHistory.length === 0 ? (
            <div className="text-sm text-slate-500">Belum ada revisi.</div>
          ) : (
            revisionHistory.map((rev) => (
              <div key={rev.id} className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{rev.author_name}</span>
                  <span>{formatDateTime(rev.created_at)}</span>
                </div>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{rev.message}</p>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewOpen}
        onClose={() => setPreviewOpen(null)}
        title={`Preview - Versi ${previewOpen?.version}`}
        size="xl"
      >
        {previewOpen && (
          <div className="space-y-3">
            {previewOpen.file.is_image ? (
              <AuthenticatedMedia
                fileId={previewOpen.file.id}
                alt={previewOpen.file.name}
                type="image"
                className="w-full max-h-[65vh] object-contain rounded-md border border-slate-200 bg-slate-50"
              />
            ) : previewOpen.file.is_pdf ? (
              <AuthenticatedMedia
                fileId={previewOpen.file.id}
                alt={previewOpen.file.name}
                type="pdf"
                className="w-full h-96 rounded-md border border-slate-200"
              />
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-md">
                <FileImage className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-600 mb-3">
                  Preview tidak tersedia untuk file ini
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    fileApi.download(previewOpen.file.id, previewOpen.file.name).catch(() => {
                      toast.error('Gagal mengunduh file');
                    })
                  }
                >
                  <Download className="w-4 h-4" />
                  Download untuk melihat
                </Button>
              </div>
            )}

            <div className="text-sm text-slate-600">
              <div>File: {previewOpen.file.name}</div>
              <div>Ukuran: {previewOpen.file.human_size}</div>
              <div>Tipe: {previewOpen.file.mime_type}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
