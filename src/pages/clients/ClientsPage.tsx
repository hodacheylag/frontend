import { FC, useEffect, useState, useRef } from 'react';
import { Layout } from '../../components/layouts';
import { Button } from '../../components/button';
import { Dialog } from '../../components/dialog';
import { TextField } from '../../components/textField';
import { DropDown } from '../../components/dropDown';
import { InteractionsList } from '../../components/interactionsList';
import { FilesList } from '../../components/filesList';
import { EditIcon, DeleteIcon, PlusIcon } from '../../assets/icons';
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
import { Interaction } from '../../types/models';
import { format } from 'date-fns';
import { FilesApi } from '../../api';
import './clientsPageStyles.scss';

export const ClientsPage: FC = () => {
  const { clients } = useAppSelector((state) => state.clients);
  const { interactions } = useAppSelector((state) => state.interactions);
  const { files } = useAppSelector((state) => state.files);
  const { role } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  // --- СОСТОЯНИЯ ---
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedInteraction, setSelectedInteraction] = useState<Interaction | null>(null);
  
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
    if (selectedClientId) {
      dispatch(getClientById(selectedClientId));
      dispatch(getClientInteractions(selectedClientId));
    } else {
      dispatch(clearInteractions());
    }
    setSelectedInteraction(null);
  }, [selectedClientId, dispatch]);

  useEffect(() => {
    const currentClient = clients.find(c => c.id === selectedClientId);
    if (currentClient?.files) {
      dispatch(setFiles(currentClient.files));
    } else {
      dispatch(setFiles([]));
    }
  }, [clients, selectedClientId, dispatch]);

  // --- ОБРАБОТЧИКИ КЛИЕНТА ---
  const openCreateClientDialog = () => {
    setFullName(''); setPhone(''); setEmail(''); setCompanyName('');
    setClientActionMode('create');
    setShowClientDialog(true);
  };

  const openEditClientDialog = () => {
    const client = clients.find(c => c.id === selectedClientId);
    if (client) {
      setFullName(client.fullName);
      setPhone(client.phone);
      setEmail(client.email);
      setCompanyName(client.companyName);
      setClientActionMode('edit');
      setShowClientDialog(true);
    }
  };

  const saveClientHandler = () => {
    if (clientActionMode === 'create') {
      dispatch(addClient({ fullName, phone, email, companyName }));
    } else if (selectedClientId) {
      dispatch(editClient({ 
        id: selectedClientId, 
        data: { fullName, phone, email, companyName } 
      }));
    }
    setShowClientDialog(false);
  };

  const deleteClientHandler = () => {
    if (selectedClientId && window.confirm('Удалить клиента?')) {
      dispatch(deleteClient(selectedClientId)).then(() => {
        setSelectedClientId(null);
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
    if (!selectedClientId) return;
    const isoDate = new Date(interactionDate).toISOString();
    
    if (interactionActionMode === 'create') {
      const res = await dispatch(addInteraction({
        clientId: selectedClientId, type, description, result, interactionDate: isoDate
      })).unwrap();
      
      if (res && dialogFiles.length > 0) {
        for (const file of dialogFiles) {
          await dispatch(uploadFile({ clientId: selectedClientId, file, interactionId: res.id }));
        }
      }
    } else if (selectedInteraction) {
      await dispatch(editInteraction({
        id: selectedInteraction.id, clientId: selectedClientId,
        data: { type, description, result, interactionDate: isoDate }
      }));
    }
    dispatch(getClientById(selectedClientId));
    dispatch(getClientInteractions(selectedClientId));
    setShowInteractionDialog(false);
  };

  const deleteInteractionHandler = (id: number) => {
    if (!selectedClientId) return;
    if (window.confirm('Удалить взаимодействие?')) {
      dispatch(deleteInteraction({ id, clientId: selectedClientId })).then(() => {
        dispatch(getClientById(selectedClientId));
        setSelectedInteraction(null);
      });
    }
  };

  // --- ОБРАБОТЧИКИ ФАЙЛОВ ---
  const openFileDialog = () => {
    setFileDialogInteractionId(selectedInteraction?.id || null);
    setShowFileDialog(true);
  };

  const fileUploadSelectHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedClientId) {
      dispatch(uploadFile({ 
        clientId: selectedClientId, file, interactionId: fileDialogInteractionId 
      })).then(() => {
        dispatch(getClientById(selectedClientId));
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
    if (!selectedClientId) return;
    if (window.confirm('Удалить файл?')) {
      dispatch(deleteFile(fileId)).then(() => {
        dispatch(getClientById(selectedClientId));
      });
    }
  };

  const canEdit = role === 'admin' || role === 'manager';
  const selectedClient = clients.find(c => c.id === selectedClientId);

  const currentFiles = selectedInteraction 
    ? files.filter(f => f.interactionId === selectedInteraction.id)
    : files;

  // --- РЕНДЕР ---
  return (
    <Layout title="Клиенты">
      <div className="clients-page">
        
        {/* ЛЕВАЯ КОЛОНКА */}
        <div className="clients-page__list">
          <div className="clients-page__list-header">
            <h3>Клиенты</h3>
          </div>

          {/* ВЫПАДАЮЩИЙ СПИСОК */}
          <div className="clients-page__dropdown-row">
            <DropDown
              label="Выберите клиента"
              items={clients.map(c => ({ text: c.fullName, value: c.id.toString() }))}
              selectedChanged={(val) => setSelectedClientId(val ? Number(val) : null)}
            />
            <div className="clients-page__dropdown-actions">
              {canEdit && (
                <EditIcon 
                  width={28} 
                  height={28} 
                  onClick={openEditClientDialog} 
                  className={!selectedClientId ? 'disabled' : ''} 
                />
              )}
              {role === 'admin' && (
                <DeleteIcon 
                  width={28} 
                  height={28} 
                  onClick={deleteClientHandler} 
                  className={!selectedClientId ? 'disabled' : ''} 
                />
              )}
              {canEdit && (
                <PlusIcon 
                  width={32} 
                  height={32} 
                  onClick={openCreateClientDialog} 
                />
              )}
            </div>
          </div>

          {selectedClientId && (
            <>
              <div className="clients-page__list-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Взаимодействия</h3>
                {canEdit && (
                  <PlusIcon 
                    width={32} 
                    height={32} 
                    onClick={openCreateInteractionDialog} 
                  />
                )}
              </div>
              <InteractionsList
                interactionsList={interactions}
                onItemClick={(id) => {
                  const inter = interactions.find(i => i.id === id);
                  setSelectedInteraction(inter || null);
                }}
                onItemEdit={canEdit ? (id) => {
                  const inter = interactions.find(i => i.id === id);
                  if (inter) openEditInteractionDialog(inter);
                } : undefined}
                onItemDelete={role === 'admin' ? deleteInteractionHandler : undefined}
                selectedInteractionId={selectedInteraction?.id}
              />
            </>
          )}
        </div>

        {/* ПРАВАЯ КОЛОНКА */}
        <div className="clients-page__details">
          {selectedClient ? (
            <>
              <div className="clients-page__details-header">
                <h2>{selectedClient.fullName}</h2>
                <div className="clients-page__details-info">
                  <span><strong>Телефон:</strong> {selectedClient.phone}</span>
                  <span><strong>Email:</strong> {selectedClient.email}</span>
                  <span><strong>Компания:</strong> {selectedClient.companyName}</span>
                </div>
              </div>

              {selectedInteraction ? (
                <div className="clients-page__block">
                  <div className="clients-page__block-header">
                    <h3>Детали взаимодействия</h3>
                  </div>
                  <p><strong>Тип:</strong> {selectedInteraction.type}</p>
                  <p><strong>Дата:</strong> {format(new Date(selectedInteraction.interactionDate), 'dd.MM.yyyy HH:mm')}</p>
                  <p><strong>Описание:</strong> {selectedInteraction.description}</p>
                  <p><strong>Результат:</strong> {selectedInteraction.result}</p>
                </div>
              ) : (
                <div className="clients-page__block">
                  <p>Выберите взаимодействие слева, чтобы увидеть детали.</p>
                </div>
              )}

              <div className="clients-page__block">
                <div className="clients-page__block-header">
                  <h3>Файлы</h3>
                  {canEdit && <Button text="Загрузить файл" onClick={openFileDialog} type="primary" />}
                </div>
                <FilesList
                  filesList={currentFiles}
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

      {/* --- ДИАЛОГИ --- */}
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

      <input type="file" ref={dialogFileInputRef} onChange={(e) => {
        const files = Array.from(e.target.files || []);
        setDialogFiles((prev) => [...prev, ...files]);
        e.target.value = '';
      }} multiple style={{ display: 'none' }} />
      
      <input type="file" ref={fileUploadInputRef} onChange={fileUploadSelectHandler} style={{ display: 'none' }} />
    </Layout>
  );
};