import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUsers, useCreateUser, useUpdateUser } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { type User, type Role } from '../types';
import {
  Button, Input, Select, Card, CardHeader, CardBody, Badge, Table, THead, TBody, TR, TH, TD,
  Loading
} from '../components/FormComponents';
import { ErrorDisplay } from '../components/ErrorDisplay';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function Users() {
  const { user, isAuthenticated } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const { data: users, isLoading, error: usersError, refetch } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'COUNTER' as Role,
    active: true,
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (editingUser) {
      setFormData({
        username: editingUser.username,
        password: '',
        role: editingUser.role,
        active: editingUser.active,
      });
    } else {
      setFormData({ username: '', password: '', role: 'COUNTER', active: true });
    }
  }, [editingUser]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!editingUser && formData.password.length < 8) {
      setFormError(t.password);
      return;
    }

    try {
      if (editingUser) {
        await updateUser.mutateAsync({
          id: editingUser.id,
          data: {
            role: formData.role,
            active: formData.active,
            password: formData.password || undefined,
          },
        });
      } else {
        await createUser.mutateAsync({
          username: formData.username,
          password: formData.password,
          role: formData.role,
        });
      }
      setEditingUser(null);
      setShowForm(false);
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save user');
    }
  };

  const handleToggleActive = async (user: User) => {
    try {
      await updateUser.mutateAsync({
        id: user.id,
        data: { active: !user.active },
      });
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to update user');
    }
  };

  if (!isAuthenticated) return <div className="page">Access denied</div>;

  return (
    <div className="page users-page">
      <div className="page-header">
        <h1>{t.navUsers}</h1>
        <Button variant="primary" onClick={() => { setEditingUser(null); setShowForm(true); }}>
          + {t.createUser}
        </Button>
      </div>

      <ErrorDisplay error={formError} />

      {/* User Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <h2>{editingUser ? t.updateUser : t.createUser}</h2>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <Input
                  id="userUsername"
                  label={t.username}
                  value={formData.username}
                  onChange={e => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  required
                  disabled={!!editingUser}
                />
                <Input
                  id="userPassword"
                  type="password"
                  label={editingUser ? `${t.password} (${t.leaveBlankToKeep})` : t.password}
                  value={formData.password}
                  onChange={e => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required={!editingUser}
                  minLength={8}
                />
                <Select
                  id="userRole"
                  label={t.role}
                  value={formData.role}
                  onChange={e => setFormData(prev => ({ ...prev, role: e.target.value as Role }))}
                >
                  <option value="ADMIN">{t.admin}</option>
                  <option value="COUNTER">{t.counter}</option>
                </Select>
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={e => setFormData(prev => ({ ...prev, active: e.target.checked }))}
                  disabled={!editingUser}
                />
                <span>{t.active}</span>
              </label>
              <div className="form-actions">
                <Button type="submit" variant="primary" loading={createUser.isPending || updateUser.isPending}>
                  {editingUser ? t.updateUser : t.createUser}
                </Button>
                <Button variant="secondary" onClick={() => { setEditingUser(null); setShowForm(false); }}>
                  {t.cancel}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Users Table */}
      <Card>
        <CardBody>
          {isLoading ? (
            <Loading message={t.loading} />
          ) : usersError ? (
            <ErrorDisplay error={usersError} retryLabel={t.retry} onRetry={() => refetch()} />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>{t.username}</TH>
                  <TH>{t.role}</TH>
                  <TH>{t.active}</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {users?.map(u => (
                  <TR key={u.id}>
                    <TD>{u.username}</TD>
                    <TD>
                      <Badge variant={u.role === 'ADMIN' ? 'warning' : 'default'}>
                        {u.role}
                      </Badge>
                    </TD>
                    <TD>
                      <Badge variant={u.active ? 'success' : 'danger'}>
                        {u.active ? t.active : t.inactive}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="action-buttons">
                        {u.id !== user?.id && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setEditingUser(u)}
                            >
                              {t.edit}
                            </Button>
                            <Button
                              variant={u.active ? 'danger' : 'success'}
                              size="sm"
                              onClick={() => handleToggleActive(u)}
                              disabled={u.role === 'ADMIN' && !u.active}
                            >
                              {u.active ? t.deactivate : t.activate}
                            </Button>
                          </>
                        )}
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}