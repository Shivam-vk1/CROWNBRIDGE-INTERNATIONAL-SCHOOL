import React, { useState } from 'react';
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
import { EmptyState, FormSection, StatusLabel } from './AdminUi';

interface SettingsFormProps {
  settingsForm: SiteSettingsData;
  setSettingsForm: React.Dispatch<React.SetStateAction<SiteSettingsData>>;
  onSaveSettings: (e: React.FormEvent) => void;
  savingSettings: boolean;
}

type WebsiteSettingsSubTab = 'general' | 'prospectus' | 'results' | 'buttons';

interface WebsiteSettingsHubProps extends SettingsFormProps {
  isSuperAdmin: boolean;
  isSeeding: boolean;
  onSeedDatabase: () => void;
}

export function AdminWebsiteSettingsHub({
  settingsForm,
  setSettingsForm,
  onSaveSettings,
  savingSettings,
  isSuperAdmin,
  isSeeding,
  onSeedDatabase,
}: WebsiteSettingsHubProps) {
  const [subTab, setSubTab] = useState<WebsiteSettingsSubTab>('general');

  const tabs: Array<{ id: WebsiteSettingsSubTab; label: string }> = [
    { id: 'general', label: 'School Profile' },
    { id: 'prospectus', label: 'Prospectus Bulletin' },
    { id: 'results', label: 'Results Portal' },
    { id: 'buttons', label: 'Custom Buttons' },
  ];

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Website settings sections"
        className="bg-white rounded-lg border border-slate-200 p-1.5 flex flex-wrap gap-1"
      >
        {tabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#0B1E3B] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1E3B]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'general' && (
        <AdminGeneralSettingsSection
          settingsForm={settingsForm}
          setSettingsForm={setSettingsForm}
          onSaveSettings={onSaveSettings}
          savingSettings={savingSettings}
          isSuperAdmin={isSuperAdmin}
          isSeeding={isSeeding}
          onSeedDatabase={onSeedDatabase}
        />
      )}

      {subTab === 'prospectus' && (
        <AdminPublicInfoSection
          settingsForm={settingsForm}
          setSettingsForm={setSettingsForm}
          onSaveSettings={onSaveSettings}
          savingSettings={savingSettings}
        />
      )}

      {subTab === 'results' && (
        <AdminResultPortalSection
          settingsForm={settingsForm}
          setSettingsForm={setSettingsForm}
          onSaveSettings={onSaveSettings}
          savingSettings={savingSettings}
        />
      )}

      {subTab === 'buttons' && (
        <AdminCustomButtonsSection
          settingsForm={settingsForm}
          setSettingsForm={setSettingsForm}
          onSaveSettings={onSaveSettings}
          savingSettings={savingSettings}
        />
      )}
    </div>
  );
}

export function AdminPublicInfoSection({
  settingsForm,
  setSettingsForm,
  onSaveSettings,
  savingSettings,
}: SettingsFormProps) {
  return (
    <div className="max-w-3xl bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.03)] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-md bg-slate-100 text-[#0B1E3B] flex items-center justify-center shrink-0">
          <ImageIcon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Prospectus &amp; Public Information Bulletin
          </h3>
          <p className="text-xs text-slate-500">
            Configure the official institutional brochure shown on the public Downloads &amp; Prospectus page.
          </p>
        </div>
      </div>

      <form onSubmit={onSaveSettings} className="p-5 space-y-5">
        <FormSection
          title="Bulletin Content"
          description="Set the headline, brochure image path, and parent-facing summary."
        >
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
              className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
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
              className="w-full px-3.5 py-2 min-h-[40px] text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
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
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
            />
          </div>
        </FormSection>

        <FormSection title="Visibility">
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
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
        </FormSection>

        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 min-h-[42px] bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50"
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
    <div className="max-w-3xl bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.03)] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-md bg-slate-100 text-[#0B1E3B] flex items-center justify-center shrink-0">
          <ExternalLink className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Examination Results Portal Link
          </h3>
          <p className="text-xs text-slate-500">
            Enable or update the external student examination results link displayed in public navigation.
          </p>
        </div>
      </div>

      <form onSubmit={onSaveSettings} className="p-5 space-y-5">
        <FormSection title="Portal Access Configuration">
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
              className="w-full px-3.5 py-2 min-h-[40px] text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
            />
          </div>
        </FormSection>

        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 min-h-[42px] bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50"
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
    <div className="max-w-3xl bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.03)] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-md bg-slate-100 text-[#0B1E3B] flex items-center justify-center shrink-0">
          <LinkIcon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Custom Website Buttons
          </h3>
          <p className="text-xs text-slate-500">
            Configure optional quick-action links for the public navigation bar and homepage hero section.
          </p>
        </div>
      </div>

      <form onSubmit={onSaveSettings} className="p-5 space-y-5">
        <FormSection
          title="Top Navigation Quick Button"
          description="Appears in the main public website header when active."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3 py-2 min-h-[40px] text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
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
        </FormSection>

        <FormSection
          title="Homepage Hero Action Button"
          description="Optional secondary call-to-action button on the homepage hero."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3 py-2 min-h-[40px] text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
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
        </FormSection>

        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 min-h-[42px] bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50"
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
      <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.03)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-slate-100 text-[#0B1E3B] flex items-center justify-center shrink-0">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
              School Profile &amp; Contact Information
            </h3>
            <p className="text-xs text-slate-500">
              Updates sync live across the homepage, contact page, WhatsApp link, and footer.
            </p>
          </div>
        </div>

        <form onSubmit={onSaveSettings} className="p-5 space-y-5">
          <FormSection
            title="Institutional Identity"
            description="Controls the active session label, hero recognition text, and tagline."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Academic Session
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={settingsForm.academicSession}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, academicSession: e.target.value })
                  }
                  className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Recognition Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={settingsForm.heroBadge}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroBadge: e.target.value })
                  }
                  className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Institutional Tagline
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={settingsForm.tagline}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, tagline: e.target.value })
                }
                className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
              />
            </div>
          </FormSection>

          <FormSection
            title="Contact & Campus Address"
            description="Official contact details displayed to parents and visitors."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Contact Phone
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={settingsForm.contactPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                  }
                  className="w-full px-3.5 py-2 min-h-[40px] text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  required
                  maxLength={100}
                  value={settingsForm.contactEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                  className="w-full px-3.5 py-2 min-h-[40px] text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Campus Location Address
              </label>
              <textarea
                rows={2}
                required
                maxLength={250}
                value={settingsForm.locationAddress}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, locationAddress: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
              />
            </div>
          </FormSection>

          <FormSection title="Campus Facilities">
            <div className="flex flex-wrap items-center gap-5">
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
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 min-h-[42px] bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? 'Saving...' : 'Save School Settings'}
            </button>
          </div>
        </form>
      </div>

      {isSuperAdmin && (
        <div className="bg-white rounded-lg border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-display font-bold text-sm text-[#0B1E3B] flex items-center gap-2">
              <Database className="w-4 h-4 text-slate-500" />
              <span>Restore Default Catalogs to Firestore</span>
            </h4>
            <p className="text-xs text-slate-500">
              Syncs verified default notices, PDF catalogs, and baseline school settings without removing admission inquiries.
            </p>
          </div>
          <button
            type="button"
            onClick={onSeedDatabase}
            disabled={isSeeding}
            className="px-4 py-2.5 min-h-[42px] rounded-md border border-slate-300 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5 text-slate-500" />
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
      <div className="max-w-xl bg-white rounded-lg border border-slate-200 p-8 text-center space-y-3">
        <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 text-[#0B1E3B] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-base text-[#0B1E3B]">
          Administrator Access Required
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Only the Super Administrator can add, modify, or revoke administrator accounts.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
            Administrator Accounts ({managedStaffList.length + 1})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage College Administration staff role profiles authenticated via Firebase Auth.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddStaff}
          className="px-4 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff Account</span>
        </button>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.03)]">
        {/* Primary Owner Row */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm text-[#0B1E3B]">Main Administrator</span>
              <StatusLabel tone="urgent" label="Super Admin" />
            </div>
            <p className="text-xs text-slate-500">
              Full institutional CMS access, role permissions, and Firestore configuration.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 shrink-0">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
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
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors duration-150"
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
                      <Key className="w-3 h-3 text-slate-400" />
                      <span>Firebase Auth</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleStaffActive(adm)}
                    className="px-3 py-1.5 min-h-[36px] rounded-md border border-slate-200 hover:border-[#0B1E3B] text-xs font-semibold text-slate-700 bg-white cursor-pointer"
                  >
                    {isEnabled ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditStaff(adm)}
                    className="px-3 py-1.5 min-h-[36px] rounded-md border border-slate-200 hover:border-[#0B1E3B] text-xs font-semibold text-slate-700 bg-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteStaff(adm)}
                    className="p-2 min-h-[36px] min-w-[36px] rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors duration-150 cursor-pointer flex items-center justify-center"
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
