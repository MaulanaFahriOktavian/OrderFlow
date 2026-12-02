import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link as LinkIcon, Copy, Check, RefreshCw, Trash2, Eye } from 'lucide-react';
import { trackingLinkApi, TrackingInfo } from '../api/trackingApi';
import { Button } from '@shared/components/ui/Button';
import { Modal } from '@shared/components/ui/Modal';
import { Input } from '@shared/components/ui/Input';
import { useToast } from '@shared/components/ui/Toast';
import { formatDateTime } from '@shared/lib/formatters';

interface TrackingLinkProps {
  orderId: string;
}

export function TrackingLink({ orderId }: TrackingLinkProps) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [trackingInfo, setTrackingInfo] = useState<TrackingInfo | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generateMutation = useMutation({
    mutationFn: () => trackingLinkApi.generate(orderId, password || undefined),
    onSuccess: (data) => {
      setTrackingInfo(data);
      setGenerateOpen(false);
      setPassword('');
      toast.success('Link tracking berhasil dibuat');
    },
    onError: () => {
      toast.error('Gagal membuat link tracking');
    },
  });

  const revokeMutation = useMutation({
    mutationFn: () => trackingLinkApi.revoke(orderId),
    onSuccess: () => {
      setTrackingInfo(null);
      toast.success('Link tracking dinonaktifkan');
    },
  });

  const handleCopy = async () => {
    if (!trackingInfo) return;
    try {
      await navigator.clipboard.writeText(trackingInfo.tracking_url);
      setCopied(true);
      toast.success('Link berhasil disalin');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Gagal menyalin link');
    }
  };

  const handleOpenInNewTab = () => {
    if (!trackingInfo) return;
    window.open(trackingInfo.tracking_url, '_blank');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <LinkIcon className="w-4 h-4" />
          Link Tracking Pelanggan
        </h2>
      </div>

      {!trackingInfo ? (
        <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg">
          <LinkIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500 mb-3">
            Buat link tracking untuk pelanggan
          </p>
          <Button size="sm" onClick={() => setGenerateOpen(true)}>
            <LinkIcon className="w-4 h-4" />
            Buat Link Tracking
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="text-xs text-slate-500 mb-1">Link Tracking</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={trackingInfo.tracking_url}
                readOnly
                className="flex-1 px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono"
              />
              <button
                onClick={handleCopy}
                className="p-2 hover:bg-white rounded border border-slate-200"
                title="Salin link"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-600" />
                )}
              </button>
              <button
                onClick={handleOpenInNewTab}
                className="p-2 hover:bg-white rounded border border-slate-200"
                title="Buka di tab baru"
              >
                <Eye className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-500">Kedaluwarsa</div>
              <div className="font-medium text-slate-900">
                {formatDateTime(trackingInfo.expires_at)}
              </div>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <div className="text-slate-500">Total Akses</div>
              <div className="font-medium text-slate-900">{trackingInfo.access_count}x</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => setGenerateOpen(true)}>
              <RefreshCw className="w-4 h-4" />
              Regenerate
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                if (confirm('Nonaktifkan link tracking ini?')) {
                  revokeMutation.mutate();
                }
              }}
            >
              <Trash2 className="w-4 h-4" />
              Nonaktifkan
            </Button>
          </div>
        </div>
      )}

      {/* Generate Modal */}
      <Modal
        isOpen={generateOpen}
        onClose={() => {
          setGenerateOpen(false);
          setPassword('');
        }}
        title="Buat Link Tracking"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Link tracking akan dikirim ke pelanggan untuk memantau perkembangan pesanan.
          </p>

          <Input
            label="Password (opsional)"
            type="text"
            placeholder="Kosongkan jika tidak perlu password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="Pelanggan harus memasukkan password ini untuk akses link"
          />

          <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded">
            <strong>Catatan:</strong> Link akan kedaluwarsa otomatis setelah 30 hari. Anda bisa
            regenerate link kapan saja.
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setGenerateOpen(false);
                setPassword('');
              }}
            >
              Batal
            </Button>
            <Button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? 'Membuat...' : 'Buat Link'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}