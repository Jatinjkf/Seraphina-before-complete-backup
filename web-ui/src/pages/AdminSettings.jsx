import { useState, useEffect } from 'react'
import { API_URL } from '../config'
import './AdminSettings.css'

function AdminSettings({ onLogout }) {
    const [settings, setSettings] = useState({
        maidName: 'Seraphina Lumière',
        timezone: 'Asia/Kolkata',
        storageChannelId: '',
        aiMode: false,
        aiProvider: 'gemini',
    })
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [message, setMessage] = useState(null)
    const [hasChanges, setHasChanges] = useState(false)

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const token = localStorage.getItem('adminToken')
            const response = await fetch(`${API_URL}/api/admin/settings`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const data = await response.json()

            if (data.success) {
                setSettings(data.settings)
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error)
            setMessage({ type: 'error', text: 'Failed to load settings' })
        } finally {
            setIsLoading(false)
        }
    }

    const handleChange = (key, value) => {
        setSettings({ ...settings, [key]: value })
        setHasChanges(true)
        setMessage(null)
    }

    const handleSave = async () => {
        setIsSaving(true)
        setMessage(null)

        try {
            const token = localStorage.getItem('adminToken')
            const response = await fetch(`${API_URL}/api/admin/settings/bulk`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ settings }),
            })

            const data = await response.json()

            if (data.success) {
                setMessage({
                    type: 'success',
                    text: 'As you command, Master~ Settings have been updated! ✨',
                })
                setHasChanges(false)
            } else {
                setMessage({
                    type: 'error',
                    text: data.error || 'Failed to save settings',
                })
            }
        } catch (error) {
            setMessage({
                type: 'error',
                text: 'Oh dear... An error occurred, Master',
            })
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p className="maid-quote">Seraphina is preparing your settings~</p>
            </div>
        )
    }

    return (
        <div className="admin-container fade-in">
            <div className="admin-header glass">
                <h1>🎀 Seraphina Lumière's Settings</h1>
                <p className="maid-quote">
                    I am at your service, Master. Please adjust my settings as you wish~
                </p>
                <button onClick={onLogout} className="btn btn-logout">
                    🚪 Leave Chamber
                </button>
            </div>

            <div className="settings-grid">
                {/* Maid Name Setting */}
                <div className="setting-card glass-strong">
                    <div className="setting-icon">👸</div>
                    <h2>Maid's Name</h2>
                    <p className="setting-description">
                        My name, as all users shall know me
                    </p>

                    <div className="form-group">
                        <input
                            type="text"
                            className="input"
                            value={settings.maidName}
                            onChange={(e) => handleChange('maidName', e.target.value)}
                            placeholder="Seraphina Lumière"
                        />
                    </div>

                    <div className="preview-box">
                        <span className="preview-label">Preview:</span>
                        <p className="preview-text">
                            "As you wish, Master~ <strong>{settings.maidName}</strong> shall remind you daily!"
                        </p>
                    </div>
                </div>

                {/* Timezone Setting */}
                <div className="setting-card glass-strong">
                    <div className="setting-icon">🕐</div>
                    <h2>Reminder Timezone</h2>
                    <p className="setting-description">
                        When midnight strikes for daily reminders
                    </p>

                    <div className="form-group">
                        <select
                            className="input"
                            value={settings.timezone}
                            onChange={(e) => handleChange('timezone', e.target.value)}
                        >
                            <option value="Asia/Kolkata">Asia/Kolkata (IST - India)</option>
                            <option value="America/New_York">America/New_York (EST - US East)</option>
                            <option value="America/Los_Angeles">America/Los_Angeles (PST - US West)</option>
                            <option value="Europe/London">Europe/London (GMT - UK)</option>
                            <option value="Europe/Paris">Europe/Paris (CET - Europe)</option>
                            <option value="Asia/Tokyo">Asia/Tokyo (JST - Japan)</option>
                            <option value="Asia/Shanghai">Asia/Shanghai (CST - China)</option>
                            <option value="Australia/Sydney">Australia/Sydney (AEST - Australia)</option>
                        </select>
                    </div>

                    <div className="preview-box">
                        <span className="preview-label">Reminders send at:</span>
                        <p className="preview-text">
                            <strong>12:00 AM</strong> in <strong>{settings.timezone}</strong>
                        </p>
                    </div>
                </div>

                {/* Storage Channel Setting */}
                <div className="setting-card glass-strong">
                    <div className="setting-icon">📦</div>
                    <h2>Storage Channel ID</h2>
                    <p className="setting-description">
                        Discord channel ID where images are permanently stored
                    </p>

                    <div className="form-group">
                        <input
                            type="text"
                            className="input"
                            value={settings.storageChannelId || ''}
                            onChange={(e) => handleChange('storageChannelId', e.target.value)}
                            placeholder="1234567890123456789"
                        />
                    </div>

                    <div className="info-box">
                        💡 Right-click channel → Copy ID (requires Developer Mode enabled in Discord)
                    </div>
                </div>

                {/* AI Mode (Phase 2 - Disabled for now) */}
                <div className="setting-card glass-strong disabled">
                    <div className="setting-icon">🤖</div>
                    <h2>AI Mode</h2>
                    <p className="setting-description">
                        Dynamic AI-generated responses (Coming in Phase 2)
                    </p>

                    <div className="toggle-container">
                        <label className="toggle">
                            <input
                                type="checkbox"
                                checked={settings.aiMode}
                                disabled
                            />
                            <span className="toggle-slider"></span>
                        </label>
                        <span className="toggle-label">
                            {settings.aiMode ? 'Enabled' : 'Disabled'}
                        </span>
                    </div>

                    <div className="info-box">
                        💡 Phase 2 feature - Coming soon!
                    </div>
                </div>

                {/* Bot Statistics */}
                <div className="setting-card glass-strong">
                    <div className="setting-icon">📊</div>
                    <h2>Bot Status</h2>
                    <p className="setting-description">
                        Current operational status
                    </p>

                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-label">Status:</span>
                            <span className="stat-value status-online">● Online</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Maid:</span>
                            <span className="stat-value">{settings.maidName}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Timezone:</span>
                            <span className="stat-value">{settings.timezone}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Storage:</span>
                            <span className="stat-value">
                                {settings.storageChannelId ? '✓ Configured' : '⚠ Not Set'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="save-section">
                {message && (
                    <div className={`alert alert-${message.type}`}>
                        {message.type === 'success' ? '✨' : '❌'} {message.text}
                    </div>
                )}

                <button
                    onClick={handleSave}
                    className={`btn ${hasChanges ? 'btn-gold' : 'btn-primary'} save-btn`}
                    disabled={!hasChanges || isSaving}
                >
                    {isSaving ? (
                        <>
                            <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></div>
                            Saving~
                        </>
                    ) : hasChanges ? (
                        <>
                            💾 Save Changes
                        </>
                    ) : (
                        <>
                            ✓ All Saved
                        </>
                    )}
                </button>

                <p className="save-hint">
                    {hasChanges
                        ? "Seraphina awaits your command, Master~"
                        : "All settings are saved, Master ✨"
                    }
                </p>
            </div>
        </div>
    )
}

export default AdminSettings
