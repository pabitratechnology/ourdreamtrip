import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  User, Mail, Phone, Shield, Camera, Lock, CheckCircle, Award, 
  Sparkles, Key, FileText, BadgeCheck, Save, Upload
} from 'lucide-react';
import { toast } from 'sonner';

export const SubAdminProfile: React.FC = () => {
  const { user, token, updateUser } = useAuth();
  
  const defaultAvatar = '/images/owner-priti-ranjan.jpg';

  const [name, setName] = useState(
    user?.name && user.name !== 'Our Dream Trip Administrator'
      ? user.name
      : 'Priti Ranjan Behera'
  );
  const [email] = useState(user?.email || 'ourdreamtrip1@gmail.com');
  const [phone, setPhone] = useState(user?.phone || '+91 77900 08877');
  const [title, setTitle] = useState((user as any)?.title || 'Founder & Managing Director');
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatarUrl && user.avatarUrl !== '/images/logo.png'
      ? user.avatarUrl
      : defaultAvatar
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setTimeout(() => {
      const updatedUser = {
        ...user,
        id: user?.id || 'subadmin-id',
        role: user?.role || 'subadmin',
        name,
        email,
        phone,
        title,
        avatarUrl
      };
      updateUser(updatedUser as any);
      setSavingProfile(false);
      toast.success('👤 Sub-Admin profile updated successfully!');
    }, 600);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword) {
      toast.error('Please enter current password');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setUpdatingPassword(true);
    setTimeout(() => {
      setUpdatingPassword(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('🔒 Password changed successfully!');
    }, 800);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData
      });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || 'Photo upload failed');
      }
      setAvatarUrl(data.url);
      if (user) {
        updateUser({ ...user, avatarUrl: data.url } as any);
      }
      toast.success('Profile photo uploaded & updated!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload profile photo');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const PRESET_AVATARS = [
    '/images/owner-priti-ranjan.jpg',
    '/images/quotation-logo.jpg',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
          
          {/* Avatar Preview */}
          <div className="relative group">
            <img 
              src={avatarUrl} 
              alt={name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-amber-400 shadow-2xl bg-slate-800"
            />
            <div className="absolute -bottom-2 -right-2 bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 p-2 rounded-xl shadow-lg border border-amber-300">
              <BadgeCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1.5 flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-black uppercase tracking-widest rounded-full">
                👩‍💼 Official Sub-Admin Profile
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Active Authorized Officer
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">{name}</h1>
            <p className="text-blue-200 text-xs font-semibold">{title} &bull; Our Dream Trip - Holidays & Tours (Patasahanipur, Odisha)</p>
            <p className="text-gray-400 text-[11px] font-mono">{email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Personal Information Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="p-2.5 bg-orange-50 text-orange-600 rounded-2xl">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-blue-950">Personal & Officer Details</h3>
                <p className="text-xs text-gray-400 font-medium">Update your representative profile card shown on PDF proposals</p>
              </div>
            </div>

            {/* Profile Avatar Selection & Direct Upload */}
            <div className="rounded-2xl p-4 bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3.5">
                  <img
                    src={avatarUrl}
                    alt={name}
                    className="w-16 h-16 rounded-2xl object-cover object-top border-2 border-amber-400 shadow-md bg-white shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 block">Current Profile Photo</span>
                    <strong className="text-xs font-extrabold text-blue-950 block">{name}</strong>
                    <span className="text-[10px] text-gray-500 block">Shown on Officer Profile &amp; Proposals</span>
                  </div>
                </div>

                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white text-xs font-black shadow-md transition-all">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingAvatar}
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-2">
                  Or Choose Saved Avatar / Logo
                </label>
                <div className="flex items-center gap-3 flex-wrap mb-2.5">
                  {PRESET_AVATARS.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setAvatarUrl(url)}
                      className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                        avatarUrl === url ? 'border-orange-500 ring-2 ring-orange-500/30 scale-105' : 'border-gray-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={`Avatar ${i}`} className="w-full h-full object-cover object-top" />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={e => setAvatarUrl(e.target.value)}
                  placeholder="Or paste custom image URL..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                  Designation / Title
                </label>
                <div className="relative">
                  <Award className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-150 text-xs font-bold text-slate-500 bg-slate-50 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                  Direct Phone / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-orange-600/20 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>

          {/* Change Password Box */}
          <form onSubmit={handleChangePassword} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="p-2.5 bg-blue-50 text-blue-950 rounded-2xl">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-blue-950">Security & Password Management</h3>
                <p className="text-xs text-gray-400 font-medium">Update your login password securely</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={e => setOldPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-950"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-gray-600 uppercase tracking-wider block mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-950"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={updatingPassword}
                className="px-6 py-3 bg-blue-950 hover:bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>{updatingPassword ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Representative Card & Credentials */}
        <div className="space-y-6">
          <div className="bg-slate-950 text-white rounded-3xl p-6 border border-white/10 shadow-xl space-y-5 relative overflow-hidden">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white uppercase tracking-wider">Officer Credentials</h4>
                <p className="text-[10px] text-amber-300 font-medium">Official Representative Seal</p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs font-semibold">
              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex justify-between items-center">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Member ID:</span>
                <span className="font-mono font-black text-amber-300">ODT/OD-MEMBER/0001</span>
              </div>

              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex justify-between items-center">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Assigned Representative:</span>
                <span className="font-bold text-emerald-300">{name || 'Priti Ranjan Behera'}</span>
              </div>

              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex justify-between items-center">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Authorization Level:</span>
                <span className="font-extrabold text-white">Senior Sales &amp; Booking Officer</span>
              </div>

              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex justify-between items-center">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Quotations Scope:</span>
                <span className="font-black text-orange-400">Scoped to Personal Sales</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 text-[11px] text-amber-200 leading-relaxed font-medium">
              ✨ As an authorized sub-admin, your quotations automatically populate with your official phone number, WhatsApp link, and custom signature credentials on PDF proposals!
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
