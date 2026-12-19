import React, { useEffect, useState } from 'react';
import { Sparkles, Upload, X } from 'lucide-react';
import { toast } from 'react-toastify';
import {
  AVATAR_PRESET_OPTIONS,
  getAvatarOption,
  isDataUrlImage,
} from '../../constants/avatars.constants';
import { useAuth } from '../../context/AuthContext';
import './ProfileModal.css';

interface ProfileModalProps {
  onClose: () => void;
}

// Crops and resizes uploaded photos to 160x160 JPEG so profile payloads stay fast and lightweight
const resizeImageToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing is not supported in this browser.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
};

export const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const { userData, updateProfile } = useAuth();
  const [name, setName] = useState(userData?.name || '');
  const [avatar, setAvatar] = useState(userData?.avatar || 'teddy');
  const [saving, setSaving] = useState(false);

  // Close modal when pressing Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const activePreset = getAvatarOption(avatar);
  const ActiveIcon = activePreset.Icon;
  const hasCustomPhoto = isDataUrlImage(avatar);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a PNG, JPG, or WEBP image.');
      return;
    }
    try {
      const resizedDataUrl = await resizeImageToDataUrl(file);
      setAvatar(resizedDataUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to process image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Display name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const ok = await updateProfile({ name: trimmedName, avatar });
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="profile-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-heading"
    >
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h2 id="profile-modal-heading" className="profile-modal-title">
            <Sparkles size={20} />
            <span>Customize Your DP</span>
          </h2>
          <button
            type="button"
            className="profile-close-btn"
            onClick={onClose}
            aria-label="Close customize profile modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Live DP Preview */}
          <div className="profile-preview-row">
            <div
              className="profile-preview-dp"
              style={
                hasCustomPhoto
                  ? undefined
                  : {
                      backgroundColor: activePreset.bg,
                      borderColor: activePreset.ring,
                      color: activePreset.iconColor,
                    }
              }
            >
              {hasCustomPhoto ? (
                <img src={avatar} alt="Selected profile preview" />
              ) : (
                <ActiveIcon size={28} strokeWidth={2.2} />
              )}
            </div>

            <div className="profile-preview-meta">
              <div className="profile-preview-name">{name.trim() || 'Your Name'}</div>
              <div className="profile-preview-email">{userData?.email}</div>
            </div>
          </div>

          {/* Display Name Input */}
          <label className="profile-field-label" htmlFor="profile-display-name">
            Display Name
          </label>
          <input
            id="profile-display-name"
            type="text"
            className="profile-name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            maxLength={50}
            required
          />

          {/* 8 Cute Pastel Avatar Presets */}
          <span className="profile-field-label">Pick a Pastel Avatar</span>
          <div className="avatar-grid">
            {AVATAR_PRESET_OPTIONS.map((item) => {
              const IconComponent = item.Icon;
              const isSelected = !hasCustomPhoto && avatar === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`avatar-option ${isSelected ? 'selected' : ''}`}
                  onClick={() => setAvatar(item.id)}
                >
                  <span
                    className="avatar-option-circle"
                    style={{
                      backgroundColor: item.bg,
                      border: `2px solid ${item.ring}`,
                      color: item.iconColor,
                    }}
                  >
                    <IconComponent size={20} strokeWidth={2.2} />
                  </span>
                  <span className="avatar-option-label">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Photo Upload */}
          <div className="profile-upload-row">
            <span className="profile-upload-hint">Or upload your photo</span>
            <label className="profile-upload-btn">
              <Upload size={14} />
              <span>Choose Photo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                hidden
              />
            </label>
          </div>

          <div className="profile-modal-actions">
            <button type="button" className="cute-btn-soft" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cute-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};