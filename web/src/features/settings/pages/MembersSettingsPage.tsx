import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, UserPlus, Trash2, Shield, Loader2 } from 'lucide-react';
import { settingsApi } from '../api/settingsApi';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { Modal } from '@shared/components/ui/Modal';
import { Badge } from '@shared/components/ui/Badge';
import { useToast } from '@shared/components/ui/Toast';
import { useAuthStore } from '@features/auth/stores/authStore';
import { formatDateTime } from '@shared/lib/formatters';
import type { Member } from '../api/settingsApi';

export function MembersSettingsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const currentUser = useAuthStore((state) => state.user);
  const currentRole = useAuthStore((state) => {
  const workspace = state.getCurrentWorkspace();
  return workspace?.role ?? null;
});

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('admin');
  const [removingMember, setRemovingMember] = useState<Member | null>(null);
  const [changingRole, setChangingRole] = useState<Member | null>(null);
  const [newRole, setNewRole] = useState('');

  const { data: members, isLoading } = useQuery({
    queryKey: ['workspace-members'],
    queryFn: settingsApi.getMembers,
  });

  const inviteMutation = useMutation({
    mutationFn: () => settingsApi.inviteMember(inviteEmail, inviteRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-members'] });
      setInviteOpen(false);
      setInviteEmail('');
      setInviteRole('admin');
      toast.success('Member berhasil diundang');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal mengundang member';
      toast.error('Gagal', message);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (membershipId: string) => settingsApi.removeMember(membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-members'] });
      setRemovingMember(null);
      toast.success('Member berhasil dihapus');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message ?? 'Gagal menghapus member';
      toast.error('Gagal', message);
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      settingsApi.updateMemberRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-members'] });
      setChangingRole(null);
      toast.success('Role member berhasil diubah');
    },
  });

  const getRoleBadge = (role: string) => {
    const map: Record<string, { variant: 'default' | 'primary' | 'success' | 'warning'; label: string }> = {
      owner: { variant: 'primary', label: 'Owner' },
      admin: { variant: 'success', label: 'Admin' },
      designer: { variant: 'warning', label: 'Designer' },
      operator: { variant: 'default', label: 'Operator' },
    };
    const r = map[role] ?? { variant: 'default', label: role };
    return <Badge variant={r.variant}>{r.label}</Badge>;
  };

  const canManage = currentRole === 'owner';

  if (isLoading) {
    return <div className="p-6 text-slate-500">Memuat...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Anggota Workspace</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola anggota tim Anda ({members?.length ?? 0} anggota)
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="w-4 h-4" />
            Undang Member
          </Button>
        )}
      </div>

      {/* Members list */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Member</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Role</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-600 uppercase">Bergabung</th>
              {canManage && <th className="px-4 py-3"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {members?.map((member) => {
              const isCurrentUser = member.user.id === currentUser?.id;
              const isOwner = member.role === 'owner';

              return (
                <tr key={member.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700">
                          {member.user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900 flex items-center gap-2">
                          {member.user.name}
                          {isCurrentUser && (
                            <span className="text-xs text-slate-500 font-normal">(Anda)</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{member.user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{getRoleBadge(member.role)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={member.status === 'active' ? 'success' : 'warning'}>
                      {member.status === 'active' ? 'Aktif' : 'Diundang'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {member.joined_at
                      ? formatDateTime(member.joined_at)
                      : member.invited_at
                      ? formatDateTime(member.invited_at)
                      : '-'}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3">
                      {!isOwner && !isCurrentUser && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setChangingRole(member);
                              setNewRole(member.role);
                            }}
                            className="p-1.5 hover:bg-slate-100 rounded"
                            title="Ubah Role"
                          >
                            <Shield className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => setRemovingMember(member)}
                            className="p-1.5 hover:bg-red-50 rounded"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Invite Modal */}
      <Modal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Undang Member Baru"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="email@contoh.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />

          <Select
            label="Role"
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            options={[
              { value: 'admin', label: 'Admin - Akses penuh kecuali pengaturan workspace' },
              { value: 'designer', label: 'Designer - Kelola desain order' },
              { value: 'operator', label: 'Operator - Kelola produksi' },
            ]}
            required
          />

          <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded">
            <strong>Catatan:</strong> Jika email belum terdaftar, akun baru akan otomatis dibuat.
            Member akan menerima instruksi login via email (fitur email coming soon).
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={() => inviteMutation.mutate()}
              disabled={!inviteEmail || inviteMutation.isPending}
            >
              {inviteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Mengundang...
                </>
              ) : (
                'Undang'
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Remove Modal */}
      <Modal
        isOpen={!!removingMember}
        onClose={() => setRemovingMember(null)}
        title="Hapus Member"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemovingMember(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => removingMember && removeMutation.mutate(removingMember.id)}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending ? 'Menghapus...' : 'Hapus'}
            </Button>
          </>
        }
      >
        {removingMember && (
          <div>
            <p className="text-sm text-slate-600">
              Hapus <strong>{removingMember.user.name}</strong> dari workspace?
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Member tidak akan bisa mengakses workspace ini lagi. Data yang dibuat oleh member akan tetap ada.
            </p>
          </div>
        )}
      </Modal>

      {/* Change Role Modal */}
      <Modal
        isOpen={!!changingRole}
        onClose={() => setChangingRole(null)}
        title="Ubah Role Member"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setChangingRole(null)}>
              Batal
            </Button>
            <Button
              onClick={() =>
                changingRole &&
                updateRoleMutation.mutate({ id: changingRole.id, role: newRole })
              }
              disabled={updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </>
        }
      >
        {changingRole && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Ubah role <strong>{changingRole.user.name}</strong>:
            </p>
            <Select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              options={[
                { value: 'admin', label: 'Admin' },
                { value: 'designer', label: 'Designer' },
                { value: 'operator', label: 'Operator' },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}