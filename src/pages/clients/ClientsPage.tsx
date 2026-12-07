import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layouts';
import { Dialog } from '../../components/dialog';
import { TextField } from '../../components/textField';
import { Button } from '../../components/button';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { getClients, addClient, editClient, deleteClient } from '../../services';
import { RoutesPaths } from '../../constants/commonConstants';
import { Client } from '../../types/models';
import './clientsPageStyles.scss';

export const ClientsPage: FC = () => {
  const { clients, loading } = useAppSelector((state) => state.clients);
  const { accessToken, role } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [showDialog, setShowDialog] = useState(false);
  const [actionMode, setActionMode] = useState<'create' | 'edit'>('create');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');

  useEffect(() => {
    if (!accessToken) {
      navigate(`/${RoutesPaths.Login}`);
    } else if (role === 'viewer') {
      dispatch(getClients());
    } else {
      dispatch(getClients());
    }
  }, [accessToken, role, navigate, dispatch]);

  const clearFields = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setCompanyName('');
    setSelectedClient(null);
  };

  const openCreateDialog = () => {
    clearFields();
    setActionMode('create');
    setShowDialog(true);
  };

  const openEditDialog = (client: Client) => {
    clearFields();
    setActionMode('edit');
    setSelectedClient(client);
    setFullName(client.fullName);
    setPhone(client.phone);
    setEmail(client.email);
    setCompanyName(client.companyName);
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    clearFields();
  };

  const saveHandler = () => {
    if (actionMode === 'create') {
      dispatch(addClient({ fullName, phone, email, companyName }));
    } else if (selectedClient) {
      dispatch(editClient({
        id: selectedClient.id,
        data: { fullName, phone, email, companyName }
      }));
    }
    closeDialog();
  };

  const deleteHandler = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить клиента?')) {
      dispatch(deleteClient(id));
    }
  };

  const canEdit = role === 'admin' || role === 'manager';

  return (
    <Layout title="Клиенты">
      <div className="clients-page">
        <div className="clients-page__header">
          <h2>Список клиентов</h2>
          {canEdit && (
            <Button text="Добавить клиента" onClick={openCreateDialog} type="primary" />
          )}
        </div>

        {loading && <div>Загрузка...</div>}

        <table className="clients-page__table">
          <thead>
            <tr>
              <th>ID</th>
              <th>ФИО</th>
              <th>Телефон</th>
              <th>Email</th>
              <th>Компания</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <td>{client.id}</td>
                <td>{client.fullName}</td>
                <td>{client.phone}</td>
                <td>{client.email}</td>
                <td>{client.companyName}</td>
                <td>
                  <div className="clients-page__actions">
                    <button onClick={() => navigate(`/${RoutesPaths.Clients}/${client.id}`)}>👁️</button>
                    {canEdit && (
                      <button onClick={() => openEditDialog(client)}>✏️</button>
                    )}
                    {role === 'admin' && (
                      <button onClick={() => deleteHandler(client.id)}>🗑️</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Dialog
          title={actionMode === 'create' ? 'Добавить клиента' : 'Редактировать клиента'}
          open={showDialog}
          onCancel={closeDialog}
          onSave={saveHandler}
        >
          <TextField labelText="ФИО" value={fullName} onChange={setFullName} />
          <TextField labelText="Телефон" value={phone} onChange={setPhone} />
          <TextField labelText="Email" value={email} onChange={setEmail} />
          <TextField labelText="Компания" value={companyName} onChange={setCompanyName} />
        </Dialog>
      </div>
    </Layout>
  );
};