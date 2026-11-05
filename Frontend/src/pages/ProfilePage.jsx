import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Avatar } from '../components/common/Avatar';
import { LiquidSelect } from '../components/common/LiquidSelect';
import { User, ShieldCheck, Save, MapPin, Camera } from 'lucide-react';

const AVATAR_SIZE = 256;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

// Center-crop to a square and downscale so the stored avatar stays small (~20-40KB).
const resizeImageToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      canvas
        .getContext('2d')
        .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image'));
    };
    img.src = url;
  });

export const ProfilePage = () => {
  const { user, setUser, showToast, setIsAuthModalOpen, setAuthMode } = useApp();
  const fileInputRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    preferredCity: 'Bengaluru',
    budget: '₹80,000 - ₹1,20,000 / mo',
    occupation: 'Senior Software Engineer'
  });

  const cityOptions = [
    { value: 'Bengaluru', label: 'Bengaluru' },
    { value: 'Mumbai', label: 'Mumbai' },
    { value: 'New Delhi', label: 'New Delhi' },
    { value: 'Gurugram', label: 'Gurugram' },
    { value: 'Noida', label: 'Noida' },
    { value: 'Pune', label: 'Pune' },
  ];

  if (!user.isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#0f0f0f] py-16 flex items-center justify-center px-4">
        <div className="bg-white dark:bg-[#171717] rounded-3xl p-8 sm:p-10 max-w-md w-full text-center border border-[#ebebeb] dark:border-[#262626] shadow-lg space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#16a34a]/10 text-[#16a34a] flex items-center justify-center mx-auto">
            <User className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-[#171717] dark:text-white tracking-tight">Sign In Required</h2>
          <p className="text-xs text-[#888888] dark:text-[#a1a1a1] leading-relaxed">
            Please log in or create an account to view and update your profile settings.
          </p>
          <div className="pt-2 flex gap-3">
            <button
              onClick={() => {
                setAuthMode('login');
                setIsAuthModalOpen(true);
              }}
              className="flex-1 py-2.5 text-xs font-semibold border border-[#ebebeb] dark:border-[#262626] rounded-xl text-[#171717] dark:text-white hover:bg-[#fafafa] dark:hover:bg-[#262626]"
            >
              Log In
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setIsAuthModalOpen(true);
              }}
              className="flex-1 py-2.5 text-xs font-bold emerald-gradient-btn text-white rounded-xl shadow-md"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file (JPG, PNG or WebP).', 'error');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      showToast('Image is too large. Please choose one under 5MB.', 'error');
      return;
    }

    setUploadingAvatar(true);
    try {
      const avatar = await resizeImageToDataUrl(file);
      setUser((prev) => ({ ...prev, avatar }));
      try {
        // Persist to the backend when logged in with a real account
        if (localStorage.getItem('rentease_token')) {
          await api.updateProfile({ avatar });
        }
        showToast('Profile photo updated!', 'success');
      } catch {
        showToast('Photo updated on this device, but could not sync to server.', 'info');
      }
    } catch {
      showToast('Could not process that image. Try another one.', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setUser({
      ...user,
      name: formData.name,
      email: formData.email,
      phone: formData.phone
    });
    showToast('Profile settings updated successfully!', 'success');
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#0f0f0f] py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="bg-white dark:bg-[#171717] rounded-2xl p-6 border border-[#ebebeb] dark:border-[#262626] shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#16a34a]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#171717] dark:text-white">Account & Profile Settings</h1>
          </div>
          <span className="text-xs font-mono font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> ID Verified
          </span>
        </div>

        {/* Profile Card & Form */}
        <div className="bg-white dark:bg-[#171717] rounded-2xl p-6 sm:p-8 border border-[#ebebeb] dark:border-[#262626] shadow-xs space-y-6">
          
          <div className="flex items-center gap-4 pb-6 border-b border-[#ebebeb] dark:border-[#262626]">
            <div className="relative shrink-0">
              <Avatar
                src={user.avatar}
                name={user.name}
                className="w-20 h-20 rounded-2xl border-2 border-[#16a34a] shadow-xs"
                textClassName="text-3xl"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                aria-label="Change profile photo"
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full emerald-gradient-btn text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#171717] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#171717] dark:text-white">{user.name}</h2>
              <p className="text-xs text-[#888888] dark:text-[#a1a1a1]">{user.email}</p>
              <p className="text-[11px] text-[#16a34a] font-semibold mt-1 capitalize">Account Mode: {user?.role || 'Tenant'}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] dark:text-white mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#fafafa] dark:bg-[#0f0f0f] border border-[#ebebeb] dark:border-[#262626] rounded-xl focus:outline-none focus:border-[#16a34a] text-[#171717] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] dark:text-white mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#fafafa] dark:bg-[#0f0f0f] border border-[#ebebeb] dark:border-[#262626] rounded-xl focus:outline-none focus:border-[#16a34a] text-[#171717] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] dark:text-white mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#fafafa] dark:bg-[#0f0f0f] border border-[#ebebeb] dark:border-[#262626] rounded-xl focus:outline-none focus:border-[#16a34a] text-[#171717] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] dark:text-white mb-1">Occupation</label>
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#fafafa] dark:bg-[#0f0f0f] border border-[#ebebeb] dark:border-[#262626] rounded-xl focus:outline-none focus:border-[#16a34a] text-[#171717] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] dark:text-white mb-1">Preferred City</label>
                <LiquidSelect
                  options={cityOptions}
                  value={formData.preferredCity}
                  onChange={(val) => setFormData({ ...formData, preferredCity: val })}
                  placeholder="Select City"
                  icon={MapPin}
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-[#ebebeb] dark:border-[#262626]">
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold emerald-gradient-btn text-white rounded-xl shadow-xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
};
