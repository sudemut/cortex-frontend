// src/pages/ApiKeys.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Eye, 
  EyeOff, 
  Copy, 
  RefreshCw, 
  Trash2, 
  Plus, 
  AlertTriangle,
  Check,
  Settings,
  Shield,
  TrendingUp,
  Key
} from 'lucide-react';
import { useAPIKeyOperations } from '@/stores/apiKeyStore';
import { CreateAPIKeyRequest} from '@/services/apiKeyService';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { useAPIKeyForm } from '@/hooks/useFormValidation';

// ============================================================================
// MODAL COMPONENTS
// ============================================================================

interface CreateAPIKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: CreateAPIKeyRequest) => Promise<void>;
  loading: boolean;
}

const CreateAPIKeyModal = ({ isOpen, onClose, onSubmit, loading }: CreateAPIKeyModalProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue
  } = useAPIKeyForm();

  const [availablePermissions] = useState<string[]>([
    'read',
    'write',
    'admin'
  ]);

  const selectedPermissions = watch('permissions') || { read: true, write: true };

  const handleSelectAll = () => {
    const currentPermissions = watch('permissions') || {};
    const allSelected = availablePermissions.every(perm => currentPermissions[perm]);
    
    if (allSelected) {
      // If all are selected, deselect all
      setValue('permissions', {});
    } else {
      // Select all
      const allPermissions = availablePermissions.reduce((acc, perm) => {
        acc[perm] = true;
        return acc;
      }, {} as { [key: string]: boolean });
      setValue('permissions', allPermissions);
    }
  };

  const onSubmitForm = async (data: any) => {
    // Remove empty rate_limit_override if not provided
    if (!data.rate_limit_override || data.rate_limit_override === '') {
      delete data.rate_limit_override;
    }
    
    // Remove empty expires_in_days if not provided
    if (!data.expires_in_days || data.expires_in_days === '') {
      delete data.expires_in_days;
    }
    
    // Convert permissions to backend format if needed
    if (data.permissions && typeof data.permissions === 'object') {
      // Ensure permissions is in the correct format
      const permissions = data.permissions;
      if (Object.keys(permissions).length === 0) {
        // If no permissions selected, use default
        data.permissions = { read: true, write: true };
      }
    }
    
    await onSubmit(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New API Key"
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        <Input
          label="API Key Name"
          placeholder="e.g., Production API"
          {...register('name')}
          error={errors.name?.message}
          helperText="Choose a descriptive name for your API key"
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-gray-300">
              Permissions
            </label>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              {Object.keys(selectedPermissions).length === availablePermissions.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="space-y-2">
            {availablePermissions.map((permission) => (
              <label key={permission} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedPermissions[permission] || false}
                  onChange={(e) => {
                    const newPermissions = { ...selectedPermissions };
                    if (e.target.checked) {
                      newPermissions[permission] = true;
                    } else {
                      delete newPermissions[permission];
                    }
                    setValue('permissions', newPermissions);
                  }}
                  className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300 capitalize">{permission}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-400">Choose the permissions for this API key</p>
        </div>

        <Input
          label="Rate Limit Override (optional)"
          type="number"
          placeholder="e.g., 1000"
          {...register('rate_limit_override')}
          error={errors.rate_limit_override?.message}
          helperText="Override default rate limit (requests per minute). Leave empty to use default."
        />

        <Input
          label="Expiration Days (optional)"
          type="number"
          placeholder="e.g., 365"
          {...register('expires_in_days')}
          error={errors.expires_in_days?.message}
          helperText="Set expiration in days (max 10 years). Leave empty for no expiration."
        />

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create API Key'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ============================================================================
// DELETE CONFIRMATION MODAL
// ============================================================================

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  keyName: string;
  loading: boolean;
}

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, keyName, loading }: DeleteConfirmModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center space-x-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h3 className="text-lg font-semibold text-white">Delete API Key</h3>
        </div>
        
        <p className="text-gray-300 mb-6">
          Are you sure you want to delete the API key <strong>"{keyName}"</strong>? 
          This action cannot be undone and all applications using this key will 
          immediately lose access.
        </p>

        <div className="flex space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
            disabled={loading}
          >
            {loading ? (
              <div className="loading-spinner"></div>
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            <span>{loading ? 'Deleting...' : 'Delete Key'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// API KEY DISPLAY MODAL (for showing full key once)
// ============================================================================

interface APIKeyDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  keyName: string;
  isRegenerated?: boolean;
}

const APIKeyDisplayModal = ({ isOpen, onClose, apiKey, keyName, isRegenerated = false }: APIKeyDisplayModalProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      toast.success('API key copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy API key');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Key className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">
            {isRegenerated ? 'API Key Regenerated' : 'API Key'}
          </h3>
        </div>
        
        <div className="bg-gray-900 rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-400 mb-2">API Key for "{keyName}":</p>
          <div className="flex items-center space-x-2">
            <code className="flex-1 text-white font-mono text-sm bg-gray-800 p-2 rounded">
              {apiKey}
            </code>
            <button
              onClick={handleCopy}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {isRegenerated ? (
          <div className="bg-red-900 border border-red-700 rounded-lg p-3 mb-4">
            <p className="text-red-200 text-sm">
              <strong>⚠️ Security Warning:</strong> This API key has been regenerated and the old key is now invalid. 
              Make sure to update your applications with this new key immediately.
            </p>
          </div>
        ) : (
          <div className="bg-blue-900 border border-blue-700 rounded-lg p-3 mb-4">
            <p className="text-blue-200 text-sm">
              <strong>ℹ️ Information:</strong> For security reasons, the full API key value is not stored in the database. 
              Only the key prefix is shown. If you need the full key, you can regenerate it using the regenerate button.
            </p>
          </div>
        )}

        <div className="bg-yellow-900 border border-yellow-700 rounded-lg p-3 mb-4">
          <p className="text-yellow-200 text-sm">
            <strong>Important:</strong> This is the only time this API key will be shown. 
            Make sure to copy and store it securely before closing this dialog.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full btn-primary"
        >
          {isRegenerated ? "I've Copied the New Key" : "Close"}
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ApiKeys() {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  const {
    apiKeys,
    loading,
    error,
    creatingKey,
    fetchAPIKeys: fetchKeys,
    createAPIKey: createKey,
    deleteAPIKey: deleteKey,
    toggleAPIKeyStatus: toggleStatus,
    copyToClipboard: copyKey,
    clearError,
    deletingKeys,
    updatingKeys,
    getStatusText: getKeyStatus,
    getStatusColor: getKeyStatusColor,
    formatLastUsed,
    formatDate,
    formatKeyForDisplay: formatKeyDisplay,
    getTimeUntilExpiration,
    regenerateAPIKey,
    getAPIKeyFull
  } = useAPIKeyOperations();

  // Helper functions for loading states
  const isDeleting = (keyId: string) => deletingKeys.has(keyId);
  const isUpdating = (keyId: string) => updatingKeys.has(keyId);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [deleteKeyId, setDeleteKeyId] = useState<string | null>(null);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<{ key: string; name: string } | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());

  // Load API keys on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchKeys();
    }
  }, [fetchKeys, isAuthenticated]);

  // Show loading while checking authentication
  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">API Keys</h1>
            <p className="text-gray-400 mt-2">Loading...</p>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  // Clear error when component unmounts
  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleCreateKey = async (request: CreateAPIKeyRequest) => {
    const result = await createKey(request);
    console.log('API Key creation result:', result);
    
    if (result) {
      // Handle response format - result is the data object from backend
      // Backend returns data.api_key structure
      const apiKeyData = result.data?.api_key || result.api_key || result;
      const fullKey = apiKeyData?.full_key;
      const keyName = apiKeyData?.name;
      
      console.log('Full key:', fullKey);
      console.log('Key name:', keyName);
      console.log('API key data:', apiKeyData);
      
      if (fullKey && keyName) {
        setShowCreateModal(false);
        setNewlyCreatedKey({ key: fullKey, name: keyName });
        setShowKeyModal(true);
        
        // Refresh the API keys list to show the new key
        await fetchKeys();
      } else {
        console.error('Missing full_key or keyName in response');
        console.error('Response structure:', result);
        console.error('API key data:', apiKeyData);
        toast.error('Failed to get API key. Please try again.');
      }
    }
  };

  const handleDeleteKey = async () => {
    if (!deleteKeyId) return;
    
    const success = await deleteKey(deleteKeyId);
    if (success) {
      setShowDeleteModal(false);
      setDeleteKeyId(null);
    }
  };

  const handleCopyKey = async (keyId: string) => {
    try {
      // Backend'den API key'in tam halini al
      const result = await getAPIKeyFull(keyId);
      
      if (result && result.api_key) {
        await copyKey(result.api_key);
        toast.success('API key copied to clipboard!');
      } else {
        console.error('Failed to get full API key from result:', result);
        toast.error('Failed to retrieve full API key');
      }
    } catch (error) {
      console.error('Copy API key error:', error);
      toast.error('Failed to retrieve full API key');
    }
  };

  const toggleKeyVisibility = (keyId: string) => {
    const newVisible = new Set(visibleKeys);
    if (newVisible.has(keyId)) {
      newVisible.delete(keyId);
    } else {
      newVisible.add(keyId);
    }
    setVisibleKeys(newVisible);
  };

  const openDeleteModal = (keyId: string) => {
    setDeleteKeyId(keyId);
    setShowDeleteModal(true);
  };

  const handleShowFullKey = async (keyId: string, keyName: string) => {
    try {
      // Backend'den API key'in tam halini al (yeni key oluşturma)
      const result = await getAPIKeyFull(keyId);
      
      console.log('Show full key result:', result);
      
      if (result && result.api_key) {
        setNewlyCreatedKey({ key: result.api_key, name: keyName });
        setShowKeyModal(true);
      } else {
        console.error('Failed to get full API key from result:', result);
        toast.error('Failed to retrieve full API key');
      }
    } catch (error) {
      console.error('Show full key error:', error);
      toast.error('Failed to retrieve full API key');
    }
  };

  const handleRegenerateKey = async (keyId: string, keyName: string) => {
    try {
      const result = await regenerateAPIKey(keyId);
      console.log('Regenerate API Key result:', result);

      if (result && result.api_key) {
        setNewlyCreatedKey({ key: result.api_key, name: keyName });
        setShowKeyModal(true);
        toast.success('API key regenerated successfully!');
        await fetchKeys(); // Refresh the list to show the new key
      } else {
        console.error('Failed to regenerate API key from result:', result);
        toast.error('Failed to regenerate API key. Please try again.');
      }
    } catch (error) {
      console.error('Regenerate API Key error:', error);
      toast.error('Failed to regenerate API key. Please try again.');
    }
  };

  const bestPractices = {
    security: [
      'Never share your API keys publicly or in version control',
      'Use environment variables in production environments',
      'Rotate keys regularly for enhanced security',
      'Monitor usage for anomalies and unauthorized access',
      'Disable or delete unused keys immediately'
    ],
    organization: [
      'Use descriptive labels to identify key purposes',
      'Separate keys by environment (dev, staging, prod)',
      'Set appropriate expiration dates for temporary access',
      'Document key purposes and ownership',
      'Review and audit key permissions regularly'
    ]
  };

  if (loading && apiKeys.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">API Keys</h1>
            <p className="text-gray-400 mt-2">Loading your API keys...</p>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">API Keys</h1>
          <p className="text-gray-400 mt-2">
            Manage your API keys and access controls
          </p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
          disabled={creatingKey}
        >
          <Plus className="w-4 h-4" />
          <span>Create Key</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-900 border border-red-700 rounded-lg p-4 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-red-200">{error}</p>
            <button 
              onClick={clearError}
              className="text-red-400 hover:text-red-300 text-sm mt-1"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* API Keys Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">Your API Keys</h3>
            <p className="text-sm text-gray-400">
              Monitor and manage your active API keys ({apiKeys.length} total)
            </p>
          </div>
          {!loading && apiKeys.length > 0 && (
            <button
              onClick={fetchKeys}
              className="text-gray-400 hover:text-white transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
        
        {apiKeys.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-400 mb-2">No API Keys Yet</h4>
            <p className="text-gray-500 mb-4">Create your first API key to get started with the Cortex API.</p>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              Create Your First API Key
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Key</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Last Used</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Created</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Expires</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {apiKeys.map((apiKey) => {
                  const isVisible = visibleKeys.has(apiKey.id);
                  const statusColor = getKeyStatusColor(apiKey.is_active);
                  const statusText = getKeyStatus(apiKey.is_active);
                  const timeUntilExpiration = getTimeUntilExpiration(apiKey.expires_at || null);
                  
                  return (
                    <tr key={apiKey.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-white font-medium">{apiKey.name}</span>
                          {apiKey.rate_limit_override && (
                            <span className="text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded">
                              Custom Limit
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-white font-mono text-sm">
                            {formatKeyDisplay(apiKey.key_prefix)}
                          </span>
                          <button 
                            onClick={() => handleCopyKey(apiKey.id)}
                            className="text-gray-400 hover:text-white transition-colors"
                            title="Copy full API key"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleShowFullKey(apiKey.id, apiKey.name)}
                            className="text-blue-400 hover:text-blue-300 transition-colors"
                            title="View API key"
                          >
                            <Key className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleRegenerateKey(apiKey.id, apiKey.name)}
                            className="text-orange-400 hover:text-orange-300 transition-colors"
                            title="Regenerate API key"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColor} bg-gray-800`}>
                          {statusText}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-400 text-sm">
                        {formatLastUsed(apiKey.last_used || null)}
                      </td>
                      <td className="py-4 px-4 text-gray-400 text-sm">
                        {formatDate(apiKey.created_at)}
                      </td>
                      <td className="py-4 px-4 text-gray-400 text-sm">
                        {timeUntilExpiration || 'Never'}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => {
                              console.log('Toggle button clicked for API key:', apiKey.id, 'Current status:', apiKey.is_active);
                              toggleStatus(apiKey.id);
                            }}
                            className={`text-gray-400 hover:text-white transition-colors ${
                              isUpdating(apiKey.id) ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            title={apiKey.is_active ? "Disable" : "Enable"}
                            disabled={isUpdating(apiKey.id)}
                          >
                            {isUpdating(apiKey.id) ? (
                              <div className="w-4 h-4 loading-spinner"></div>
                            ) : (
                              <Settings className="w-4 h-4" />
                            )}
                          </button>
                          <button 
                            onClick={() => openDeleteModal(apiKey.id)}
                            className={`text-gray-400 hover:text-red-400 transition-colors ${
                              isDeleting(apiKey.id) ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            title="Delete"
                            disabled={isDeleting(apiKey.id)}
                          >
                            {isDeleting(apiKey.id) ? (
                              <div className="w-4 h-4 loading-spinner"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Best Practices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Shield className="w-5 h-5 text-red-400 mr-2" />
            Security Best Practices
          </h3>
          <ul className="space-y-2">
            {bestPractices.security.map((practice, index) => (
              <li key={index} className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-gray-300 text-sm">{practice}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 text-blue-400 mr-2" />
            Organization Tips
          </h3>
          <ul className="space-y-2">
            {bestPractices.organization.map((practice, index) => (
              <li key={index} className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-gray-300 text-sm">{practice}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Modals */}
      <CreateAPIKeyModal
        key="create-api-key-modal"
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateKey}
        loading={creatingKey}
      />

      <DeleteConfirmModal
        key="delete-confirm-modal"
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteKey}
        keyName={apiKeys.find(k => k.id === deleteKeyId)?.name ?? ''}
        loading={deleteKeyId ? isDeleting(deleteKeyId) : false}
      />

      {newlyCreatedKey && (
        <APIKeyDisplayModal
          key="api-key-display-modal"
          isOpen={showKeyModal}
          onClose={() => {
            setShowKeyModal(false);
            setNewlyCreatedKey(null);
          }}
          apiKey={newlyCreatedKey.key}
          keyName={newlyCreatedKey.name}
          isRegenerated={newlyCreatedKey.key.startsWith('sk_')} // Check if it's a new key or a regenerated one
        />
      )}
    </div>
  );
}