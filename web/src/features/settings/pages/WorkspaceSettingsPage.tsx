import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Save, Loader2, Upload } from 'lucide-react';
import { settingsApi } from '../api/settingsApi';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { useToast } from '@shared/components/ui/Toast';

export function WorkspaceSettingsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: workspace, isLoading } = useQuery({
    queryKey: ['workspace-settings'],
    queryFn: settingsApi.getWorkspace,
  });

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  // Initialize form when data loads
  if (workspace && !initialized) {
    setForm({
      name: workspace.name,
      phone: workspace.phone ?? '',
      email: workspace.email ?? '',
      address: workspace.address ?? '',
    });
    setLogoPreview(workspace.logo_url);
    setInitialized(true);
  }

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => settingsApi.updateWorkspace(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-settings'] });
      toast.success('Pengaturan workspace berhasil diperbarui');
    },
    onError: () => {
      toast.error('Gagal memperbarui pengaturan');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    if (form.phone) formData.append('phone', form.phone);
    if (form.email) formData.append('email', form.email);
    if (form.address) formData.append('address', form.address);
    if (logoFile) formData.append('logo', logoFile);

    updateMutation.mutate(formData);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  if (isLoading) {
    return <div className="p-6 text-slate-500">Memuat...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan Workspace</h1>
        <p className="text-sm text-slate-500 mt-1">Kelola informasi workspace Anda</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Logo */}
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Logo Workspace</h2>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-10 h-10 text-slate-400" />
              )}
            </div>
            <div>
              <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-md text-sm cursor-pointer hover:bg-slate-50">
                <Upload className="w-4 h-4" />
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-500 mt-1">Maksimal 2MB. Format: JPG, PNG</p>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">Informasi Workspace</h2>

          <Input
            label="Nama Workspace"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Telepon"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="email@workspace.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Alamat</label>
            <textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500"
              rows={3}
              placeholder="Alamat lengkap workspace"
            />
          </div>
        </div>

        {/* Info Plan */}
        <div className="bg-white rounded-lg border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-2">Paket Langganan</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-900 capitalize">
                {workspace?.subscription_plan ?? 'Trial'}
              </div>
              <div className="text-xs text-slate-500">
                Fitur paket akan tersedia di versi berikutnya
              </div>
            </div>
            <Button variant="secondary" size="sm" disabled>
              Upgrade
            </Button>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}