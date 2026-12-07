import { FC, useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../../components/layouts';
import { InteractionList } from '../../components/interactionsList';
import { FilesList } from '../../components/filesList';
import { Button } from '../../components/button';
import { Dialog } from '../../components/dialog';
import { TextField } from '../../components/textField';
import { DropDown } from '../../components/dropDown';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { getClientById, getClients } from '../../services/clientService';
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

  // Refs
  const dialogFileInputRef = useRef<HTMLInputElement>(null); // для формы взаимодействия
  const fileUploadInputRef = useRef<HTMLInputElement>(null); // для отдельного диалога файла

  // Состояния для взаимодействий
  const [showDialog, setShowDialog] = useState(false);
  const [actionMode, setActionMode] = useState<'create' | 'edit'>('create');
  const [selectedInteraction, setSelectedInteraction] = useState<Interaction | null>(null);
  const [type, setType] = useState('Звонок');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState('');
  const [interactionDate, setInteractionDate] = useState(new Date().toISOString().slice(0, 16));
  const [dialogFiles, setDialogFiles] = useState<File[]>([]);

  // Состояния для диалога загрузки отдельного файла
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [fileDialogInteractionId, setFileDialogInteractionId] = useState<number | null>(null);

  const client = clients.find((c) => c.id === clientId);

  useEffect(() => {
    if (!accessToken) {
      navigate(`/${RoutesPaths.Login}`);
      return;
    }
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

  // --- ВЗАИМОДЕЙСТВИЯ ---
  const clearFields = () => {
    setType('Звонок');
    setDescription('');
    setResult('');
    setInteractionDate(new Date().toISOString().slice(0, 16));
    setSelectedInteraction(null);
    setDialogFiles([]);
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
    setDialogFiles([]);
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    clearFields();
  };

  const dialogFileSelectHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setDialogFiles((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  const saveHandler = async () => {
    const isoDate = new Date(interactionDate).toISOString();
    try {
      if (actionMode === 'create') {
        const createdInteraction = await dispatch(addInteraction({
          clientId, type, description, result, interactionDate: isoDate
        })).unwrap();

        if (createdInteraction && dialogFiles.length > 0) {
          for (const file of dialogFiles) {
            await dispatch(uploadFile({ clientId, file, interactionId: createdInteraction.id }));
          }
        }
      } else if (selectedInteraction) {
        await dispatch(editInteraction({
          id: selectedInteraction.id,
          clientId,
          data: { type, description, result, interactionDate: isoDate }
        }));
      }
      dispatch(getClientById(clientId));
      dispatch(getClientInteractions(clientId));
      closeDialog();
    } catch (error) {
      console.error('Ошибка при сохранении:', error);
      alert('Не удалось сохранить взаимодействие');
    }
  };

  const deleteHandler = (interactionId: number) => {
  if (window.confirm('Удалить взаимодействие? Все прикреплённые файлы также будут удалены.')) {
    dispatch(deleteInteraction({ id: interactionId, clientId })).then(() => {
      dispatch(getClientById(clientId)); 
      dispatch(getClientInteractions(clientId));
    });
  }
};

  // --- ФАЙЛЫ ---
  const openFileDialog = () => {
    setFileDialogInteractionId(null);
    setShowFileDialog(true);
  };

  const closeFileDialog = () => {
    setShowFileDialog(false);
    setFileDialogInteractionId(null);
  };

  const fileUploadSelectHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      dispatch(uploadFile({ 
        clientId, 
        file, 
        interactionId: fileDialogInteractionId 
      })).then(() => {
        dispatch(getClientById(clientId));
        closeFileDialog();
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
            {canEdit && <Button text="Загрузить файл" onClick={openFileDialog} type="primary" />}
          </div>

          <FilesList
            filesList={files}
            onDownload={downloadFileHandler}
            onDelete={deleteFileHandler}
            canDelete={role === 'admin'}
          />
        </div>

        {/* --- ДИАЛОГ ВЗАИМОДЕЙСТВИЯ --- */}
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
          
          <div className="dialog-files">
            <Button 
              text="Прикрепить файлы" 
              type="secondary" 
              onClick={() => dialogFileInputRef.current?.click()} 
            />
            {dialogFiles.length > 0 && (
              <ul className="dialog-files__list">
                {dialogFiles.map((f, idx) => (
                  <li key={idx}>{f.name}</li>
                ))}
              </ul>
            )}
          </div>
        </Dialog>

        {/* --- ДИАЛОГ ЗАГРУЗКИ ОТДЕЛЬНОГО ФАЙЛА --- */}
        <Dialog
          title="Загрузить файл"
          open={showFileDialog}
          onCancel={closeFileDialog}
          onSave={() => fileUploadInputRef.current?.click()}
        >
          <DropDown
            label="Привязать к взаимодействию (необязательно)"
            items={interactions.map((i) => ({
              text: `${i.type} — ${format(new Date(i.interactionDate), 'dd.MM.yyyy HH:mm')}`,
              value: i.id.toString()
            }))}
            selectedChanged={(val) => setFileDialogInteractionId(val ? Number(val) : null)}
          />
          <p style={{ fontSize: '12px', color: '#888' }}>
            Нажмите «Сохранить» — откроется окно выбора файла. Файл загрузится сразу после выбора.
          </p>
        </Dialog>

        {/* --- СКРЫТЫЕ ИНПУТЫ (ВНЕ DIALOG) --- */}
        <input
          type="file"
          ref={dialogFileInputRef}
          onChange={dialogFileSelectHandler}
          multiple
          style={{ display: 'none' }}
        />
        <input
          type="file"
          ref={fileUploadInputRef}
          onChange={fileUploadSelectHandler}
          style={{ display: 'none' }}
        />
      </div>
    </Layout>
  );
};