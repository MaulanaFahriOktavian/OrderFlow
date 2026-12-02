import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Package,
  CreditCard,
  Calendar,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  MessageSquare,
  AlertCircle,
  Loader2,
  Eye,
  Download,
} from 'lucide-react';
import { trackingApi } from '../api/trackingApi';
import { TrackingTimeline } from '../components/TrackingTimeline';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { Badge } from '@shared/components/ui/Badge';
import { formatCurrency, formatDate } from '@shared/lib/formatters';
import { clsx } from 'clsx';

export function TrackingPage() {
  const { token } = useParams<{ token: string }>();
  const queryClient = useQueryClient();

  const [password, setPassword] = useState('');
  const [passwordSubmitted, setPasswordSubmitted] = useState(false);
  const [revisionOpen, setRevisionOpen] = useState<string | null>(null);
  const [revisionMessage, setRevisionMessage] = useState('');
  const [previewOpen, setPreviewOpen] = useState<string | null>(null);

  // Fetch tracking data
  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['tracking', token, passwordSubmitted ? password : null],
    queryFn: () => trackingApi.get(token!, passwordSubmitted ? password : undefined),
    enabled: !!token,
    retry: false,
  });

  // Fetch designs
  const { data: designs } = useQuery({
    queryKey: ['tracking-designs', token, passwordSubmitted ? password : null],
    queryFn: () => trackingApi.getDesigns(token!, passwordSubmitted ? password : undefined),
    enabled: !!token && !!data,
  });

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: (designId: string) =>
      trackingApi.approveDesign(token!, designId, passwordSubmitted ? password : undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracking', token] });
      queryClient.invalidateQueries({ queryKey: ['tracking-designs', token] });
      alert('Desain berhasil disetujui!');
    },
    onError: () => {
      alert('Gagal menyetujui desain.');
    },
  });

  // Revision mutation
  const revisionMutation = useMutation({
    mutationFn: ({ designId, message }: { designId: string; message: string }) =>
      trackingApi.requestRevision(
        token!,
        designId,
        message,
        passwordSubmitted ? password : undefined
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracking', token] });
      queryClient.invalidateQueries({ queryKey: ['tracking-designs', token] });
      setRevisionOpen(null);
      setRevisionMessage('');
      alert('Permintaan revisi berhasil dikirim!');
    },
  });

  // Handle password error
  const isPasswordRequired =
    error &&
    (error as any)?.response?.data?.error?.code === 'PASSWORD_REQUIRED';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  // Error states
  if (error && !isPasswordRequired) {
    const errorCode = (error as any)?.response?.data?.error?.code;
    const errorMessage =
      errorCode === 'INVALID_TOKEN'
        ? 'Link tracking tidak valid atau sudah tidak aktif.'
        : 'Terjadi kesalahan. Silakan coba lagi nanti.';

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg border border-slate-200 p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-slate-900 mb-2">Link Tidak Valid</h1>
          <p className="text-sm text-slate-600">{errorMessage}</p>
          <p className="text-xs text-slate-500 mt-4">
            Silakan hubungi penyedia jasa untuk mendapatkan link tracking yang baru.
          </p>
        </div>
      </div>
    );
  }

  // Password required
  if (isPasswordRequired && !passwordSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-sm w-full bg-white rounded-lg border border-slate-200 p-6">
          <h1 className="text-lg font-bold text-slate-900 mb-2">Link Dilindungi</h1>
          <p className="text-sm text-slate-600 mb-4">
            Link tracking ini dilindungi password. Masukkan password untuk melanjutkan.
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 mb-3"
            onKeyDown={(e) => {
              if (e.key === 'Enter') setPasswordSubmitted(true);
            }}
          />
          <Button onClick={() => setPasswordSubmitted(true)} className="w-full">
            Buka
          </Button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { order, workspace } = data;

  // Filter designs yang bisa di-approve (status submitted)
  const designsForApproval = designs?.filter((d) => d.status === 'submitted') ?? [];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {workspace.logo_url ? (
              <img src={workspace.logo_url} alt={workspace.name} className="w-10 h-10 rounded-md" />
            ) : (
              <div className="w-10 h-10 bg-primary-100 rounded-md flex items-center justify-center">
                <span className="text-primary-700 font-bold">{workspace.name.charAt(0)}</span>
              </div>
            )}
            <div>
              <div className="font-semibold text-slate-900">{workspace.name}</div>
              <div className="text-xs text-slate-500">Pelacakan Pesanan</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Order Info */}
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="font-mono text-sm text-slate-500 mb-1">{order.number}</div>
              <h1 className="text-xl font-bold text-slate-900">{order.title}</h1>
            </div>
            <Badge
              variant={
                order.status === 'completed'
                  ? 'success'
                  : order.status === 'cancelled'
                  ? 'danger'
                  : 'primary'
              }
            >
              {order.status === 'draft' && 'Diterima'}
              {order.status === 'confirmed' && 'Dikonfirmasi'}
              {order.status === 'in_production' && 'Dalam Produksi'}
              {order.status === 'ready' && 'Siap Diambil'}
              {order.status === 'completed' && 'Selesai'}
              {order.status === 'cancelled' && 'Dibatalkan'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            {order.due_date && (
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-500">Estimasi Selesai</div>
                  <div className="text-slate-900">{formatDate(order.due_date)}</div>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2">
              <CreditCard className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Total</div>
                <div className="text-slate-900 font-medium">{formatCurrency(order.total_price)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Perkembangan Pesanan
          </h2>
          <TrackingTimeline steps={order.timeline} currentStatus={order.status} />
        </div>

        {/* Design Approval */}
        {designs && designs.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Desain
            </h2>

            <div className="space-y-3">
              {designs.map((design) => (
                <div
                  key={design.id}
                  className="border border-slate-200 rounded-lg p-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 bg-slate-100 rounded-md flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {design.file.is_image ? (
                        <img
                          src={design.file.url}
                          alt={design.file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-8 h-8 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">Versi {design.version}</span>
                        <Badge
                          variant={
                            design.status === 'approved'
                              ? 'success'
                              : design.status === 'submitted'
                              ? 'primary'
                              : 'default'
                          }
                        >
                          {design.status_label}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-500 truncate">{design.file.name}</div>

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => setPreviewOpen(design.id)}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          Lihat
                        </button>
                        <a
                          href={design.file.url}
                          download
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          Download
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Actions untuk desain yang menunggu approval */}
                  {design.status === 'submitted' && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                      <Button
                        size="sm"
                        onClick={() => approveMutation.mutate(design.id)}
                        disabled={approveMutation.isPending}
                        className="flex-1"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {approveMutation.isPending ? 'Memproses...' : 'Setujui Desain'}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setRevisionOpen(design.id)}
                        className="flex-1"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Minta Revisi
                      </Button>
                    </div>
                  )}

                  {design.status === 'approved' && design.approved_by && (
                    <div className="text-xs text-emerald-600 mt-2 pt-2 border-t border-slate-100">
                      ✓ Disetujui pada {new Date(design.approved_at!).toLocaleString('id-ID')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Info */}
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Informasi Pembayaran
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Total Tagihan</span>
              <span className="font-medium">{formatCurrency(order.total_price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Sudah Dibayar</span>
              <span className="font-medium text-emerald-600">
                {formatCurrency(order.paid_amount)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200">
              <span className="font-semibold">Sisa Pembayaran</span>
              <span className="font-bold text-slate-900">
                {formatCurrency(order.remaining_amount)}
              </span>
            </div>
          </div>

          {order.remaining_amount > 0 && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-900">
              Silakan lakukan pelunasan sebelum pesanan diambil/dikirim.
            </div>
          )}

          {order.remaining_amount === 0 && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-md text-sm text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Pembayaran sudah lunas. Terima kasih!
            </div>
          )}
        </div>

        {/* Customer Notes */}
        {order.customer_notes && (
          <div className="bg-white rounded-lg border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900 mb-2">Catatan</h2>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{order.customer_notes}</p>
          </div>
        )}

        {/* Workspace Contact */}
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Butuh Bantuan?</h2>
          <div className="space-y-2 text-sm">
            {workspace.phone && (
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-4 h-4 text-slate-400" />
                <a href={`tel:${workspace.phone}`} className="hover:text-primary-600">
                  {workspace.phone}
                </a>
              </div>
            )}
            {workspace.email && (
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400" />
                <a href={`mailto:${workspace.email}`} className="hover:text-primary-600">
                  {workspace.email}
                </a>
              </div>
            )}
            {workspace.address && (
              <div className="flex items-start gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                <span>{workspace.address}</span>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-3xl mx-auto px-4 py-6 text-center text-xs text-slate-500">
        Dilayani oleh <strong>{workspace.name}</strong> • Ditenagai oleh OrderFlow
      </footer>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewOpen}
        onClose={() => setPreviewOpen(null)}
        title="Preview Desain"
        size="xl"
      >
        {previewOpen && designs && (
          <div>
            {designs
              .filter((d) => d.id === previewOpen)
              .map((design) => (
                <div key={design.id}>
                  {design.file.is_image ? (
                    <img
                      src={design.file.url}
                      alt={design.file.name}
                      className="w-full rounded-md"
                    />
                  ) : design.file.is_pdf ? (
                    <iframe
                      src={design.file.url}
                      className="w-full h-96 rounded-md border border-slate-200"
                      title={design.file.name}
                    />
                  ) : (
                    <div className="text-center py-12 bg-slate-50 rounded-md">
                      <Package className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                      <p className="text-sm text-slate-600 mb-3">
                        Preview tidak tersedia untuk file ini
                      </p>
                      <a
                        href={design.file.url}
                        download
                        className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                      >
                        Download untuk melihat
                      </a>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </Modal>

      {/* Revision Modal */}
      <Modal
        isOpen={!!revisionOpen}
        onClose={() => {
          setRevisionOpen(null);
          setRevisionMessage('');
        }}
        title="Minta Revisi Desain"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Jelaskan revisi yang Anda inginkan. Tim akan menghubungi Anda setelah revisi selesai.
          </p>
          <textarea
            value={revisionMessage}
            onChange={(e) => setRevisionMessage(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
            rows={4}
            placeholder="Contoh: Tolong ubah warna background menjadi biru..."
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
                  designId: revisionOpen,
                  message: revisionMessage,
                })
              }
              disabled={!revisionMessage.trim() || revisionMutation.isPending}
            >
              {revisionMutation.isPending ? 'Mengirim...' : 'Kirim Permintaan'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}