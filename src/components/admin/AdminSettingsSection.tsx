import React from 'react';
import {
  Database,
  ExternalLink,
  Image as ImageIcon,
  Link as LinkIcon,
  Lock,
  Settings,
  UserPlus,
  Users,
  Edit3,
  Trash2,
  Key,
} from 'lucide-react';
import { AdminProfileItem, SiteSettingsData } from '../../data/schoolData';
import { EmptyState, StatusLabel } from './AdminUi';

interface SettingsFormProps {
  settingsForm: SiteSettingsData;
  setSettingsForm: React.Dispatch<React.SetStateAction<SiteSettingsData>>;
  onSaveSettings: (e: React.FormEvent) => void;
  savingSettings: boolean;
}

export function AdminPublicInfoSection({
  settingsForm,
  setSettingsForm,
  onSaveSettings,
  savingSettings,
}: SettingsFormProps) {
  return (
    <div className="max-w-2xl bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.04)] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#0B1E3B]/5 text-[#0B1E3B] flex items-center justify-center shrink-0">
          <ImageIcon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Prospectus &amp; Public Information Bulletin
          </h3>
          <p className="text-xs text-slate-500">
            Configure the official institutional brochure displayed on the Downloads &amp; Prospectus page.
          </p>
        </div>
      </div>

      <form onSubmit={onSaveSettings} className="p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Bulletin Heading
          </label>
          <input
            type="text"
            maxLength={120}
            value={settingsForm.publicInfoTitle || ''}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, publicInfoTitle: e.target.value })
            }
            className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Image or Asset URL
          </label>
          <input
            type="text"
            maxLength={300}
            value={settingsForm.publicInfoImageUrl || ''}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, publicInfoImageUrl: e.target.value })
            }
            className="w-full px-3.5 py-2 min-h-[40px] text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Brief Description
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={settingsForm.publicInfoDescription || ''}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, publicInfoDescription: e.target.value })
            }
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={settingsForm.publicInfoActive !== false}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, publicInfoActive: e.target.checked })
            }
            className="w-4 h-4 rounded border-slate-300 text-[#0B1E3B]"
          />
          <span>Publish prospectus bulletin on public website</span>
        </label>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 min-h-[42px] bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'Saving...' : 'Save Prospectus Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AdminResultPortalSection({
  settingsForm,
  setSettingsForm,
  onSaveSettings,
  savingSettings,
}: SettingsFormProps) {
  return (
    <div className="max-w-2xl bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.04)] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#0B1E3B]/5 text-[#0B1E3B] flex items-center justify-center shrink-0">
          <ExternalLink className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Examination Results Portal Link
          </h3>
          <p className="text-xs text-slate-500">
            Enable or update the external student results portal link shown across public menus.
          </p>
        </div>
      </div>

      <form onSubmit={onSaveSettings} className="p-5 space-y-4">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={settingsForm.showResultsPortal}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, showResultsPortal: e.target.checked })
            }
            className="w-4 h-4 rounded border-slate-300 text-[#0B1E3B]"
          />
          <span>Show Results Portal link on public website</span>
        </label>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Results Portal URL
          </label>
          <input
            type="url"
            maxLength={300}
            value={settingsForm.resultsPortalUrl || ''}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, resultsPortalUrl: e.target.value })
            }
            placeholder="https://results.crownbridge.edu.in"
            className="w-full px-3.5 py-2 min-h-[40px] text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
          />
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 min-h-[42px] bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'Saving...' : 'Save Results Portal Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AdminCustomButtonsSection({
  settingsForm,
  setSettingsForm,
  onSaveSettings,
  savingSettings,
}: SettingsFormProps) {
  return (
    <div className="max-w-2xl bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.04)] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#0B1E3B]/5 text-[#0B1E3B] flex items-center justify-center shrink-0">
          <LinkIcon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Custom Website Buttons
          </h3>
          <p className="text-xs text-slate-500">
            Configure optional quick-action links for the public navigation and homepage hero.
          </p>
        </div>
      </div>

      <form onSubmit={onSaveSettings} className="p-5 space-y-5">
        <div className="space-y-3 pb-5 border-b border-slate-200">
          <h4 className="font-display text-xs font-bold text-[#0B1E3B]">
            Top Navigation Quick Button
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Button Label
              </label>
              <input
                type="text"
                maxLength={60}
                value={settingsForm.customNavButtonName || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, customNavButtonName: e.target.value })
                }
                placeholder="e.g. Student Portal"
                className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Destination URL
              </label>
              <input
                type="text"
                maxLength={300}
                value={settingsForm.customNavButtonUrl || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, customNavButtonUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full px-3 py-2 min-h-[40px] text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settingsForm.customNavButtonActive}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, customNavButtonActive: e.target.checked })
              }
              className="w-4 h-4 rounded border-slate-300"
            />
            <span>Display in public navigation menu</span>
          </label>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-xs font-bold text-[#0B1E3B]">
            Homepage Hero Action Button
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Button Label
              </label>
              <input
                type="text"
                maxLength={60}
                value={settingsForm.customHeroButtonName || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, customHeroButtonName: e.target.value })
                }
                placeholder="e.g. Download Prospectus"
                className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Destination URL
              </label>
              <input
                type="text"
                maxLength={300}
                value={settingsForm.customHeroButtonUrl || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, customHeroButtonUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full px-3 py-2 min-h-[40px] text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settingsForm.customHeroButtonActive}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, customHeroButtonActive: e.target.checked })
              }
              className="w-4 h-4 rounded border-slate-300"
            />
            <span>Display on homepage hero section</span>
          </label>
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 min-h-[42px] bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'Saving...' : 'Save Button Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
}

interface GeneralSettingsSectionProps extends SettingsFormProps {
  isSuperAdmin: boolean;
  isSeeding: boolean;
  onSeedDatabase: () => void;
}

export function AdminGeneralSettingsSection({
  settingsForm,
  setSettingsForm,
  onSaveSettings,
  savingSettings,
  isSuperAdmin,
  isSeeding,
  onSeedDatabase,
}: GeneralSettingsSectionProps) {
  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0B1E3B]/5 text-[#0B1E3B] flex items-center justify-center shrink-0">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
              School Profile &amp; Contact Information
            </h3>
            <p className="text-xs text-slate-500">
              Updates sync live across the homepage, contact page, WhatsApp button, and footer.
            </p>
          </div>
        </div>

        <form onSubmit={onSaveSettings} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Academic Session
              </label>
              <input
                type="text"
                maxLength={40}
                value={settingsForm.academicSession}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, academicSession: e.target.value })
                }
                className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hero Recognition Label
              </label>
              <input
                type="text"
                maxLength={120}
                value={settingsForm.heroBadge}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroBadge: e.target.value })
                }
                className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Institutional Tagline
            </label>
            <input
              type="text"
              maxLength={160}
              value={settingsForm.tagline}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, tagline: e.target.value })
              }
              className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contact Phone
              </label>
              <input
                type="text"
                maxLength={40}
                value={settingsForm.contactPhone}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                }
                className="w-full px-3.5 py-2 min-h-[40px] text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                maxLength={100}
                value={settingsForm.contactEmail}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                }
                className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Campus Location Address
            </label>
            <textarea
              rows={2}
              maxLength={250}
              value={settingsForm.locationAddress}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, locationAddress: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B1E3B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.hostelAvailable}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, hostelAvailable: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300"
              />
              <span>Hostel Facility Active</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.transportAvailable}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, transportAvailable: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300"
              />
              <span>School Transport Active</span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 min-h-[42px] bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? 'Saving...' : 'Save School Settings'}
            </button>
          </div>
        </form>
      </div>

      {isSuperAdmin && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-display font-bold text-sm text-[#0B1E3B] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#C99A3B]" />
              <span>Restore Default Catalogs to Firestore</span>
            </h4>
            <p className="text-xs text-slate-500">
              Syncs verified default notices, PDF catalogs, and baseline site settings without wiping custom inquiries.
            </p>
          </div>
          <button
            type="button"
            onClick={onSeedDatabase}
            disabled={isSeeding}
            className="px-4 py-2.5 min-h-[42px] rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0B1E3B] text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5 text-[#C99A3B]" />
            <span>{isSeeding ? 'Syncing...' : 'Sync Default Data'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

interface AdminUsersSectionProps {
  isSuperAdmin: boolean;
  managedStaffList: AdminProfileItem[];
  onOpenAddStaff: () => void;
  onEditStaff: (staff: AdminProfileItem) => void;
  onToggleStaffActive: (staff: AdminProfileItem) => void;
  onRequestDeleteStaff: (staff: AdminProfileItem) => void;
}

export function AdminUsersSection({
  isSuperAdmin,
  managedStaffList,
  onOpenAddStaff,
  onEditStaff,
  onToggleStaffActive,
  onRequestDeleteStaff,
}: AdminUsersSectionProps) {
  if (!isSuperAdmin) {
    return (
      <div className="max-w-xl bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
        <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-[#B48426] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-base text-[#0B1E3B]">
          Role Management Restricted
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Only the Super Administrator has permission to add, edit, or revoke administrator accounts.
        </p>
        <p className="text-xs text-slate-500 pt-1">
          Current Role: <span className="font-semibold text-[#0B1E3B]">College Administration</span>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Administrator Directory ({managedStaffList.length + 1})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage College Administration staff role profiles authenticated via Firebase Auth.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddStaff}
          className="px-4 py-2 min-h-[40px] rounded-lg bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#D8B25E]" />
          <span>Add Staff Account</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
        {/* Primary Owner Row */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm text-[#0B1E3B]">Main Administrator</span>
              <StatusLabel tone="urgent" label="Super Admin" />
            </div>
            <p className="text-xs text-slate-500">
              Full system access, role permissions, and Firestore configuration.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 shrink-0">
            <Lock className="w-3.5 h-3.5 text-[#C99A3B]" />
            <span>Primary Owner</span>
          </div>
        </div>

        {managedStaffList.length === 0 ? (
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title="No staff administrator profiles"
            description="Add a College Administration staff account to grant access to notices, documents, and inquiries."
            actionLabel="Add Staff Account"
            onAction={onOpenAddStaff}
          />
        ) : (
          managedStaffList.map((adm) => {
            const displayUserId = adm.userId || adm.email.split('@')[0];
            const isEnabled = adm.isActive !== false;
            return (
              <div
                key={adm.uid}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{adm.name}</span>
                    <StatusLabel
                      tone={isEnabled ? 'published' : 'danger'}
                      label={isEnabled ? 'Active' : 'Disabled'}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span>
                      User ID:{' '}
                      <code className="font-mono font-semibold text-slate-800">{displayUserId}</code>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Key className="w-3 h-3 text-[#C99A3B]" />
                      <span>Firebase Auth</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleStaffActive(adm)}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-xs font-semibold text-slate-700 bg-white cursor-pointer"
                  >
                    {isEnabled ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditStaff(adm)}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-xs font-semibold text-slate-700 bg-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteStaff(adm)}
                    className="p-2 min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer flex items-center justify-center"
                    aria-label={`Delete ${adm.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
