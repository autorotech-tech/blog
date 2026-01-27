'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getApiKeys, saveApiKey, updateApiKey, deleteApiKey, type ApiKey, type ApiKeyType } from '@/lib/api-keys'
import { Plus, Trash2, Edit, X, Check, Key } from 'lucide-react'

export default function SettingsPage() {
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [newKeyType, setNewKeyType] = useState<ApiKeyType>('gemini')
  const [newKeyValue, setNewKeyValue] = useState('')
  const [newKeyName, setNewKeyName] = useState('')

  useEffect(() => {
    loadKeys()
  }, [])

  function loadKeys() {
    setKeys(getApiKeys())
  }

  function handleAddKey() {
    if (!newKeyValue.trim()) {
      alert('Введите ключ API')
      return
    }

    saveApiKey({
      type: newKeyType,
      key: newKeyValue.trim(),
      name: newKeyName.trim() || undefined,
      isActive: true,
    })

    setNewKeyValue('')
    setNewKeyName('')
    loadKeys()
  }

  function handleToggleActive(id: string, isActive: boolean) {
    updateApiKey(id, { isActive: !isActive })
    loadKeys()
  }

  function handleDelete(id: string) {
    if (!confirm('Вы уверены, что хотите удалить этот ключ?')) {
      return
    }
    deleteApiKey(id)
    loadKeys()
  }

  function handleEditName(id: string, name: string) {
    updateApiKey(id, { name })
    setEditingKey(null)
    loadKeys()
  }

  const geminiKeys = keys.filter(k => k.type === 'gemini')
  const glmKeys = keys.filter(k => k.type === 'glm')

  return (
    <div className="min-h-screen bg-[#0F172A] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold gradient-text mb-2">Настройки API</h1>
          <p className="text-slate-400">Управление API ключами для Gemini и GLM</p>
        </div>

        {/* Add New Key */}
        <div className="glass-card rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-slate-100 mb-4">Добавить новый ключ</h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="key-type">Тип API</Label>
              <select
                id="key-type"
                value={newKeyType}
                onChange={(e) => setNewKeyType(e.target.value as ApiKeyType)}
                className="mt-1 w-full px-3 py-2 bg-dark-800 border border-[rgba(0,245,212,0.1)] rounded-md text-slate-100"
              >
                <option value="gemini">Gemini</option>
                <option value="glm">GLM</option>
              </select>
            </div>

            <div>
              <Label htmlFor="key-name">Название (опционально)</Label>
              <Input
                id="key-name"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="Мой Gemini ключ"
                className="mt-1 bg-dark-800 border-[rgba(0,245,212,0.1)]"
              />
            </div>

            <div>
              <Label htmlFor="key-value">API ключ *</Label>
              <Input
                id="key-value"
                type="password"
                value={newKeyValue}
                onChange={(e) => setNewKeyValue(e.target.value)}
                placeholder="Введите API ключ"
                className="mt-1 bg-dark-800 border-[rgba(0,245,212,0.1)] font-mono"
              />
            </div>

            <Button
              onClick={handleAddKey}
              className="bg-[#00F5D4] hover:bg-[#38bdf8] text-dark-900"
            >
              <Plus className="h-4 w-4 mr-2" />
              Добавить ключ
            </Button>
          </div>
        </div>

        {/* Gemini Keys */}
        <div className="glass-card rounded-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Key className="h-5 w-5 text-[#00F5D4]" />
            <h2 className="text-xl font-semibold text-slate-100">Gemini ключи</h2>
            <span className="text-sm text-slate-400">({geminiKeys.length})</span>
          </div>

          {geminiKeys.length === 0 ? (
            <p className="text-slate-400 text-center py-4">Нет ключей Gemini</p>
          ) : (
            <div className="space-y-2">
              {geminiKeys.map((key) => (
                <KeyItem
                  key={key.id}
                  apiKey={key}
                  editingKey={editingKey}
                  setEditingKey={setEditingKey}
                  onToggleActive={handleToggleActive}
                  onDelete={handleDelete}
                  onEditName={handleEditName}
                />
              ))}
            </div>
          )}
        </div>

        {/* GLM Keys */}
        <div className="glass-card rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Key className="h-5 w-5 text-[#00F5D4]" />
            <h2 className="text-xl font-semibold text-slate-100">GLM ключи</h2>
            <span className="text-sm text-slate-400">({glmKeys.length})</span>
          </div>

          {glmKeys.length === 0 ? (
            <p className="text-slate-400 text-center py-4">Нет ключей GLM</p>
          ) : (
            <div className="space-y-2">
              {glmKeys.map((key) => (
                <KeyItem
                  key={key.id}
                  apiKey={key}
                  editingKey={editingKey}
                  setEditingKey={setEditingKey}
                  onToggleActive={handleToggleActive}
                  onDelete={handleDelete}
                  onEditName={handleEditName}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function KeyItem({
  apiKey,
  editingKey,
  setEditingKey,
  onToggleActive,
  onDelete,
  onEditName,
}: {
  apiKey: ApiKey
  editingKey: string | null
  setEditingKey: (id: string | null) => void
  onToggleActive: (id: string, isActive: boolean) => void
  onDelete: (id: string) => void
  onEditName: (id: string, name: string) => void
}) {
  const [editName, setEditName] = useState(apiKey.name || '')

  return (
    <div className="flex items-center justify-between p-3 bg-dark-800 rounded-lg border border-[rgba(0,245,212,0.1)]">
      <div className="flex-1">
        {editingKey === apiKey.id ? (
          <div className="flex items-center gap-2">
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Название"
              className="flex-1 h-8 bg-dark-900 border-[rgba(0,245,212,0.1)]"
              autoFocus
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                onEditName(apiKey.id, editName)
              }}
              className="h-8 px-2 text-green-400"
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditName(apiKey.name || '')
                setEditingKey(null)
              }}
              className="h-8 px-2 text-red-400"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div>
              <div className="flex items-center gap-2">
                {apiKey.name ? (
                  <span className="font-medium text-slate-100">{apiKey.name}</span>
                ) : (
                  <span className="text-slate-400">Без названия</span>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingKey(apiKey.id)
                    setEditName(apiKey.name || '')
                  }}
                  className="h-6 px-2 text-slate-400 hover:text-slate-100"
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
              <div className="text-xs text-slate-500 font-mono mt-1">
                {apiKey.key.substring(0, 8)}...{apiKey.key.substring(apiKey.key.length - 4)}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onToggleActive(apiKey.id, apiKey.isActive)}
          className={`px-3 py-1 rounded text-xs font-medium ${
            apiKey.isActive
              ? 'bg-green-600/20 text-green-400'
              : 'bg-gray-600/20 text-gray-400'
          }`}
        >
          {apiKey.isActive ? 'Активен' : 'Неактивен'}
        </button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onDelete(apiKey.id)}
          className="h-8 px-2 text-red-400 hover:text-red-300"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
