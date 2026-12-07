import { FC, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../../components/layouts';
import { InteractionList } from '../../components/interactionsList';
import { Button } from '../../components/button';
import { Dialog } from '../../components/dialog';
import { TextField } from '../../components/textField';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { getClientById } from '../../services/clientService'; 
import { getClientInteractions, addInteraction, editInteraction, deleteInteraction } from '../../services';
import { clearInteractions } from '../../store/slices';
import { RoutesPaths } from '../../constants/commonConstants';
import { Interaction } from '../../types/models';
import { format } from 'date-fns';
import './clientDetailPageStyles.scss';

export const ClientDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const clientId = Number(id);

  const { clients } = useAppSelector((state) => state.clients);
  const { interactions } = useAppSelector((state) => state.interactions);
  const { role, accessToken } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [showDialog, setShowDialog] = useState(false);
  const [actionMode, setActionMode] = useState<'create' | 'edit'>('create');
  const [selectedInteraction, setSelectedInteraction] = useState<Interaction | null>(null);

  const [type, setType] = useState('Звонок');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState('');
  const [interactionDate, setInteractionDate] = useState(new Date().toISOString().slice(0, 16));

  const client = clients.find((c) => c.id === clientId);

  useEffect(() => {
    if (!accessToken) {
      navigate(`/${RoutesPaths.Login}`);
      return;
    }
    dispatch(getClientInteractions(clientId));
    return () => {
      dispatch(clearInteractions());
    };
  }, [accessToken, clientId, dispatch, navigate]);

  const clearFields = () => {
    setType('Звонок');
    setDescription('');
    setResult('');
    setInteractionDate(new Date().toISOString().slice(0, 16));
    setSelectedInteraction(null);
  };

  const openCreateDialog = () => {
    clearFields();
    setActionMode('create');
    setShowDialog(true);
  };

  const openEditDialog = (interaction: Interaction) => {
    setSelectedInteraction(interaction);
    setActionMode('edit');
    setType(interaction.type);
    setDescription(interaction.description);
    setResult(interaction.result);
    setInteractionDate(interaction.interactionDate.slice(0, 16));
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    clearFields();
  };

  const saveHandler = () => {
    const isoDate = new Date(interactionDate).toISOString();
    if (actionMode === 'create') {
      dispatch(addInteraction({
        clientId,
        type,
        description,
        result,
        interactionDate: isoDate
      }));
    } else if (selectedInteraction) {
      dispatch(editInteraction({
        id: selectedInteraction.id,
        clientId,
        data: { type, description, result, interactionDate: isoDate }
      }));
    }
    closeDialog();
  };

  const deleteHandler = (interactionId: number) => {
    if (window.confirm('Удалить взаимодействие?')) {
      dispatch(deleteInteraction({ id: interactionId, clientId }));
    }
  };

  const canEdit = role === 'admin' || role === 'manager';

  if (!client) {
    return (
      <Layout>
        <div className="client-detail">Клиент не найден</div>
      </Layout>
    );
  }

  return (
    <Layout title={`Клиент: ${client.fullName}`}>
      <div className="client-detail">
        <Button text="Назад к списку" onClick={() => navigate(`/${RoutesPaths.Clients}`)} />
        <div className="client-detail__info">
          <p><strong>Телефон:</strong> {client.phone}</p>
          <p><strong>Email:</strong> {client.email}</p>
          <p><strong>Компания:</strong> {client.companyName}</p>
          <p><strong>Дата создания:</strong> {format(new Date(client.createdAt), 'dd.MM.yyyy')}</p>
        </div>

        <div className="client-detail__header">
          <h3>История взаимодействий</h3>
          {canEdit && <Button text="Добавить взаимодействие" onClick={openCreateDialog} type="primary" />}
        </div>

        <InteractionList
          interactionsList={interactions}
          onEdit={openEditDialog}
          onDelete={deleteHandler}
          canEdit={canEdit}
        />

        <Dialog
          title={actionMode === 'create' ? 'Добавить взаимодействие' : 'Редактировать взаимодействие'}
          open={showDialog}
          onCancel={closeDialog}
          onSave={saveHandler}
        >
          <TextField labelText="Тип (Звонок, Встреча, Письмо)" value={type} onChange={setType} />
          <TextField labelText="Описание" value={description} onChange={setDescription} />
          <TextField labelText="Результат" value={result} onChange={setResult} />
          <TextField labelText="Дата и время" type="datetime-local" value={interactionDate} onChange={setInteractionDate} />
        </Dialog>
      </div>
    </Layout>
  );
};