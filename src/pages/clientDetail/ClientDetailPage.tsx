import { FC, useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../../components/layouts';
import { InteractionList } from '../../components/interactionsList';
import { FilesList } from '../../components/filesList';
import { Button } from '../../components/button';
import { Dialog } from '../../components/dialog';
import { TextField } from '../../components/textField';
// import { DropDown } from '../../components/dropDown'; // <-- если создал DropDown
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { getClientById, getClients } from '../../services/clientService'; // <-- добавил getClients
import { 
  getClientInteractions, 
  addInteraction, 
  editInteraction, 
  deleteInteraction,
  uploadFile,
  deleteFile
} from '../../services';
import { clearInteractions, setFiles } from '../../store/slices';
import { RoutesPaths } from '../../constants/commonConstants';
import { Interaction } from '../../types/models';
import { format } from 'date-fns';
import { FilesApi } from '../../api';
import './clientDetailPageStyles.scss';

export const ClientDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const clientId = Number(id);

  const { clients } = useAppSelector((state) => state.clients);
  const { interactions } = useAppSelector((state) => state.interactions);
  const { files } = useAppSelector((state) => state.files);
  const { role, accessToken } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showDialog, setShowDialog] = useState(false);
  const [actionMode, setActionMode] = useState<'create' | 'edit'>('create');
  const [selectedInteraction, setSelectedInteraction] = useState<Interaction | null>(null);
  const [selectedInteractionId, setSelectedInteractionId] = useState<number | null>(null); // <-- для привязки файла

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
    // Загружаем клиентов, если их ещё нет
    if (clients.length === 0) {
      dispatch(getClients());
    }
    dispatch(getClientById(clientId));
    dispatch(getClientInteractions(clientId));

    return () => {
      dispatch(clearInteractions());
    };
  }, [accessToken, clientId, dispatch, navigate, clients.length]);

  useEffect(() => {
    if (client?.files) {
      dispatch(setFiles(client.files));
    }
  }, [client, dispatch]);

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

  // --- ФАЙЛЫ ---
  const uploadFileHandler = () => {
    fileInputRef.current?.click();
  };

  const fileSelectHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      dispatch(uploadFile({ 
        clientId, 
        file, 
        interactionId: selectedInteractionId // <-- передаем выбранное взаимодействие
      })).then(() => {
        dispatch(getClientById(clientId));
      });
      e.target.value = '';
    }
  };

  const downloadFileHandler = async (fileId: number, displayName: string) => {
    try {
      const blob = await FilesApi.downloadFile(fileId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', displayName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Ошибка скачивания', error);
    }
  };

  const deleteFileHandler = (fileId: number) => {
    if (window.confirm('Удалить файл?')) {
      dispatch(deleteFile(fileId)).then(() => {
        dispatch(getClientById(clientId));
      });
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

        {/* --- БЛОК ФАЙЛОВ --- */}
        <div className="client-detail__files">
          <div className="client-detail__header">
            <h3>Файлы</h3>
            {canEdit && <Button text="Загрузить файл" onClick={uploadFileHandler} type="primary" />}
          </div>

          {/* Выбор взаимодействия для привязки файла
          <DropDown
            label="Привязать к взаимодействию (необязательно)"
            items={interactions.map((i) => ({
              text: `${i.type} — ${format(new Date(i.interactionDate), 'dd.MM.yyyy HH:mm')}`,
              value: i.id.toString()
            }))}
            selectedChanged={(val) => setSelectedInteractionId(val ? Number(val) : null)}
          /> */}

          <input
            type="file"
            ref={fileInputRef}
            onChange={fileSelectHandler}
            style={{ display: 'none' }}
          />
          <FilesList
            filesList={files}
            onDownload={downloadFileHandler}
            onDelete={deleteFileHandler}
            canDelete={role === 'admin'}
          />
        </div>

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