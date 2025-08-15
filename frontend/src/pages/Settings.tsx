import { useState } from 'react';
import { Save, User, Mail, Bell } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsForm } from '@/hooks/useFormValidation';
import { Input, Checkbox } from '@/components/ui/Form';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import toast from 'react-hot-toast';

export function Settings() {
  const { user } = useAuthStore();
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useSettingsForm({
    display_name: user?.name || '',
    email: user?.email || '',
    timezone: 'UTC',
    language: 'en',
    notifications: {
      email_notifications: true,
      api_usage_alerts: true,
      security_alerts: true
    }
  });

  const onSubmit = async (data: any) => {
    try {
      // TODO: Implement API call to update settings
      console.log('Settings data:', data);
      toast.success('Settings updated successfully!');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  const timezoneOptions = [
    { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
    { value: 'EST', label: 'EST (Eastern Standard Time)' },
    { value: 'PST', label: 'PST (Pacific Standard Time)' },
    { value: 'CET', label: 'CET (Central European Time)' },
    { value: 'JST', label: 'JST (Japan Standard Time)' },
  ];

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
    { value: 'it', label: 'Italian' },
    { value: 'pt', label: 'Portuguese' },
    { value: 'ru', label: 'Russian' },
    { value: 'ja', label: 'Japanese' },
    { value: 'ko', label: 'Korean' },
    { value: 'zh', label: 'Chinese' },
    { value: 'ar', label: 'Arabic' },
    { value: 'tr', label: 'Turkish' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Account Settings */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <User className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Account Settings</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Display Name"
              leftIcon={<User className="w-4 h-4" />}
              placeholder="Enter your display name"
              error={errors.display_name?.message}
              {...register('display_name')}
            />
            
            <Input
              label="Email Address"
              type="email"
              leftIcon={<Mail className="w-4 h-4" />}
              placeholder="Enter your email address"
              error={errors.email?.message}
              {...register('email')}
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Timezone
              </label>
              <select 
                className="input-field w-full"
                {...register('timezone')}
              >
                {timezoneOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.timezone?.message && (
                <p className="text-sm text-red-400 mt-1">{errors.timezone.message}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Language
              </label>
              <select 
                className="input-field w-full"
                {...register('language')}
              >
                {languageOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.language?.message && (
                <p className="text-sm text-red-400 mt-1">{errors.language.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Notification Settings</h3>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowNotificationSettings(true)}
            >
              Advanced Settings
            </Button>
          </div>
          
          <div className="space-y-4">
            <Checkbox
              label="Email Notifications"
              helperText="Receive important updates via email"
              {...register('notifications.email_notifications')}
            />
            
            <Checkbox
              label="API Usage Alerts"
              helperText="Get notified when approaching usage limits"
              {...register('notifications.api_usage_alerts')}
            />
            
            <Checkbox
              label="Security Alerts"
              helperText="Receive security-related notifications"
              {...register('notifications.security_alerts')}
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            loading={isSubmitting}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Changes
          </Button>
        </div>
      </form>

      {/* Advanced Notification Settings Modal */}
      <Modal
        isOpen={showNotificationSettings}
        onClose={() => setShowNotificationSettings(false)}
        title="Advanced Notification Settings"
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Email Preferences</h4>
            <div className="space-y-3">
              <Checkbox
                label="Weekly Usage Reports"
                helperText="Receive weekly summaries of your API usage"
              />
              <Checkbox
                label="Monthly Billing Notifications"
                helperText="Get notified about billing and subscription changes"
              />
              <Checkbox
                label="Product Updates"
                helperText="Stay informed about new features and improvements"
              />
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-2">Real-time Alerts</h4>
            <div className="space-y-3">
              <Checkbox
                label="High Error Rate Alerts"
                helperText="Get notified when error rates exceed thresholds"
              />
              <Checkbox
                label="Rate Limit Warnings"
                helperText="Receive warnings before hitting rate limits"
              />
              <Checkbox
                label="Suspicious Activity"
                helperText="Get alerts for unusual API usage patterns"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() => setShowNotificationSettings(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => setShowNotificationSettings(false)}
            >
              Save Settings
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
} 