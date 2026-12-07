import { FC, useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layouts';
import { Button } from '../../components/button';
import { Dialog } from '../../components/dialog';
import { TextField } from '../../components/textField';
import { DropDown } from '../../components/dropDown';
import { InteractionList } from '../../components/interactionsList';
import { FilesList } from '../../components/filesList';
import { EditIcon, DeleteIcon } from '../../assets/icons';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { getClients, addClient, editClient, deleteClient, getClientById } from '../../services/clientService';
import { 
  getClientInteractions, 
  addInteraction, 
  editInteraction, 
  deleteInteraction,
  uploadFile,
  deleteFile
} from '../../services';
import { clearInteractions, setFiles } from '../../store/slices';
import { Interaction, Client } from '../../types/models';
import { format } from 'date-fns';
import { FilesApi } from '../../api';
import './clientsPageStyles.scss';

export const ClientsPage: FC = () => {
  const { clients } = useAppSelector((state) => state.clients);
  const { interactions } = useAppSelector((state) => state.interactions);
  const { files } = useAppSelector((state) => state.files);
  const { role } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // --- СОСТОЯНИЯ ---
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Диалоги
  const [showClientDialog, setShowClientDialog] = useState(false);
  const [clientActionMode, setClientActionMode] = useState<'create' | 'edit'>('create');
  const [showInteractionDialog, setShowInteractionDialog] = useState(false);
  const [interactionActionMode, setInteractionActionMode] = useState<'create' | 'edit'>('create');
  const [showFileDialog, setShowFileDialog] = useState(false);
  
  // Поля клиента
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  
  // Поля взаимодействия
  const [selectedInteraction, setSelectedInteraction] = useState<Interaction | null>(null);
  const [type, setType] = useState('Звонок');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState('');
  const [interactionDate, setInteractionDate] = useState(new Date().toISOString().slice(0, 16));
  const [dialogFiles, setDialogFiles] = useState<File[]>([]);
  
  // Файлы
  const [fileDialogInteractionId, setFileDialogInteractionId] = useState<number | null>(null);
  const dialogFileInputRef = useRef<HTMLInputElement>(null);
  const fileUploadInputRef = useRef<HTMLInputElement>(null);

  // --- ЗАГРУЗКА ---
  useEffect(() => {
    dispatch(getClients());
  }, [dispatch]);

  useEffect(() => {
    if (selectedClient) {
      dispatch(getClientById(selectedClient.id));
      dispatch(getClientInteractions(selectedClient.id));
    }
  }, [selectedClient, dispatch]);

  useEffect(() => {
    if (selectedClient?.files) {
      dispatch(setFiles(selectedClient.files));
    }
  }, [selectedClient, dispatch]);

  // --- ОБРАБОТЧИКИ КЛИЕНТА ---
  const openCreateClientDialog = () => {
    setFullName(''); setPhone(''); setEmail(''); setCompanyName('');
    setClientActionMode('create');
    setShowClientDialog(true);
  };

  const openEditClientDialog = (client: Client) => {
    setFullName(client.fullName);
    setPhone(client.phone);
    setEmail(client.email);
    setCompanyName(client.companyName);
    setSelectedClient(client);
    setClientActionMode('edit');
    setShowClientDialog(true);
  };

  const saveClientHandler = () => {
    if (clientActionMode === 'create') {
      dispatch(addClient({ fullName, phone, email, companyName }));
    } else if (selectedClient) {
      dispatch(editClient({ 
        id: selectedClient.id, 
        data: { fullName, phone, email, companyName } 
      }));
    }
    setShowClientDialog(false);
  };

  const deleteClientHandler = (id: number) => {
    if (window.confirm('Удалить клиента?')) {
      dispatch(deleteClient(id)).then(() => {
        if (selectedClient?.id === id) setSelectedClient(null);
      });
    }
  };

  // --- ОБРАБОТЧИКИ ВЗАИМОДЕЙСТВИЙ ---
  const openCreateInteractionDialog = () => {
    setType('Звонок'); setDescription(''); setResult('');
    setInteractionDate(new Date().toISOString().slice(0, 16));
    setDialogFiles([]);
    setInteractionActionMode('create');
    setShowInteractionDialog(true);
  };

  const openEditInteractionDialog = (interaction: Interaction) => {
    setSelectedInteraction(interaction);
    setType(interaction.type); setDescription(interaction.description);
    setResult(interaction.result);
    setInteractionDate(interaction.interactionDate.slice(0, 16));
    setDialogFiles([]);
    setInteractionActionMode('edit');
    setShowInteractionDialog(true);
  };

  const saveInteractionHandler = async () => {
    if (!selectedClient) return;
    const isoDate = new Date(interactionDate).toISOString();
    
    if (interactionActionMode === 'create') {
      const res = await dispatch(addInteraction({
        clientId: selectedClient.id, type, description, result, interactionDate: isoDate
      })).unwrap();
      
      if (res && dialogFiles.length > 0) {
        for (const file of dialogFiles) {
          await dispatch(uploadFile({ clientId: selectedClient.id, file, interactionId: res.id }));
        }
      }
    } else if (selectedInteraction) {
      await dispatch(editInteraction({
        id: selectedInteraction.id, clientId: selectedClient.id,
        data: { type, description, result, interactionDate: isoDate }
      }));
    }
    dispatch(getClientById(selectedClient.id));
    dispatch(getClientInteractions(selectedClient.id));
    setShowInteractionDialog(false);
  };

  const deleteInteractionHandler = (id: number) => {
    if (!selectedClient) return;
    if (window.confirm('Удалить взаимодействие?')) {
      dispatch(deleteInteraction({ id, clientId: selectedClient.id })).then(() => {
        dispatch(getClientById(selectedClient.id));
      });
    }
  };

  // --- ОБРАБОТЧИКИ ФАЙЛОВ ---
  const openFileDialog = () => {
    setFileDialogInteractionId(null);
    setShowFileDialog(true);
  };

  const fileUploadSelectHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedClient) {
      dispatch(uploadFile({ 
        clientId: selectedClient.id, file, interactionId: fileDialogInteractionId 
      })).then(() => {
        dispatch(getClientById(selectedClient.id));
        setShowFileDialog(false);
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
    if (!selectedClient) return;
    if (window.confirm('Удалить файл?')) {
      dispatch(deleteFile(fileId)).then(() => {
        dispatch(getClientById(selectedClient.id));
      });
    }
  };

  const canEdit = role === 'admin' || role === 'manager';

  const currentClient = clients.find(c => c.id === selectedClient?.id) || selectedClient;

  // --- РЕНДЕР ---
  return (
    <Layout title="Клиенты">
      <div className="clients-page">
        
        {/* ЛЕВАЯ КОЛОНКА (СПИСОК) */}
        <div className="clients-page__list">
          <div className="clients-page__list-header">
            <h3>Список клиентов</h3>
            {canEdit && <Button text="+" onClick={openCreateClientDialog} type="primary" />}
          </div>
          {clients.map((client) => (
            <div 
              key={client.id} 
              className={`clients-page__list-item ${selectedClient?.id === client.id ? 'active' : ''}`}
              onClick={() => setSelectedClient(client)}
            >
              <span>{client.fullName}</span>
              <div className="clients-page__list-actions">
                {canEdit && <EditIcon width={16} height={16} onClick={(e) => { e.stopPropagation(); openEditClientDialog(client); }} />}
                {role === 'admin' && <DeleteIcon width={16} height={16} onClick={(e) => { e.stopPropagation(); deleteClientHandler(client.id); }} />}
              </div>
            </div>
          ))}
        </div>

        {/* ПРАВАЯ КОЛОНКА (ДЕТАЛИ) */}
        <div className="clients-page__details">
          {currentClient ? (  // <-- было selectedClient
            <>
              <div className="clients-page__details-header">
                <h2>{currentClient.fullName}</h2>  {/* <-- было selectedClient */}
                <div className="clients-page__details-info">
                  <span><strong>Телефон:</strong> {currentClient.phone}</span>
                  <span><strong>Email:</strong> {currentClient.email}</span>
                  <span><strong>Компания:</strong> {currentClient.companyName}</span>
                  <span><strong>Создан:</strong> {format(new Date(currentClient.createdAt), 'dd.MM.yyyy')}</span>
                </div>
              </div>

              {/* БЛОК ВЗАИМОДЕЙСТВИЙ */}
              <div className="clients-page__block">
                <div className="clients-page__block-header">
                  <h3>История взаимодействий</h3>
                  {canEdit && <Button text="Добавить" onClick={openCreateInteractionDialog} type="primary" />}
                </div>
                <InteractionList
                  interactionsList={interactions}
                  onEdit={openEditInteractionDialog}
                  onDelete={deleteInteractionHandler}
                  canEdit={canEdit}
                />
              </div>

              {/* БЛОК ФАЙЛОВ */}
              <div className="clients-page__block">
                <div className="clients-page__block-header">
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
            </>
          ) : (
            <div className="clients-page__empty">Выберите клиента из списка</div>
          )}
        </div>
      </div>

      {/* ДИАЛОГИ (вне колонок, чтобы не перекрывались) */}
      
      {/* Диалог клиента */}
      <Dialog
        title={clientActionMode === 'create' ? 'Добавить клиента' : 'Редактировать клиента'}
        open={showClientDialog}
        onCancel={() => setShowClientDialog(false)}
        onSave={saveClientHandler}
      >
        <TextField labelText="ФИО" value={fullName} onChange={setFullName} />
        <TextField labelText="Телефон" value={phone} onChange={setPhone} />
        <TextField labelText="Email" value={email} onChange={setEmail} />
        <TextField labelText="Компания" value={companyName} onChange={setCompanyName} />
      </Dialog>

      {/* Диалог взаимодействия */}
      <Dialog
        title={interactionActionMode === 'create' ? 'Добавить взаимодействие' : 'Редактировать взаимодействие'}
        open={showInteractionDialog}
        onCancel={() => setShowInteractionDialog(false)}
        onSave={saveInteractionHandler}
      >
        <TextField labelText="Тип" value={type} onChange={setType} />
        <TextField labelText="Описание" value={description} onChange={setDescription} />
        <TextField labelText="Результат" value={result} onChange={setResult} />
        <TextField labelText="Дата и время" type="datetime-local" value={interactionDate} onChange={setInteractionDate} />
        <div className="dialog-files">
          <Button text="Прикрепить файлы" type="secondary" onClick={() => dialogFileInputRef.current?.click()} />
          {dialogFiles.length > 0 && (
            <ul>{dialogFiles.map((f, idx) => <li key={idx}>{f.name}</li>)}</ul>
          )}
        </div>
      </Dialog>

      {/* Диалог загрузки файла */}
      <Dialog
        title="Загрузить файл"
        open={showFileDialog}
        onCancel={() => setShowFileDialog(false)}
        onSave={() => fileUploadInputRef.current?.click()}
      >
        <DropDown
          label="Привязать к взаимодействию"
          items={interactions.map((i) => ({
            text: `${i.type} — ${format(new Date(i.interactionDate), 'dd.MM.yyyy HH:mm')}`,
            value: i.id.toString()
          }))}
          selectedChanged={(val) => setFileDialogInteractionId(val ? Number(val) : null)}
        />
      </Dialog>

      {/* Скрытые инпуты */}
      <input type="file" ref={dialogFileInputRef} onChange={(e) => {
        const files = Array.from(e.target.files || []);
        setDialogFiles((prev) => [...prev, ...files]);
        e.target.value = '';
      }} multiple style={{ display: 'none' }} />
      
      <input type="file" ref={fileUploadInputRef} onChange={fileUploadSelectHandler} style={{ display: 'none' }} />
    </Layout>
  );
};