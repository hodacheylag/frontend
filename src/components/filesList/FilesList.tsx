import { FC } from 'react';
import { format } from 'date-fns';
import { FilesListProps } from './FilesListProps';
import './filesListStyles.scss';
import { DeleteIcon, DownloadIcon } from '../../assets/icons';

export const FilesList: FC<FilesListProps> = ({
  filesList,
  onDownload,
  onDelete,
  canDelete
}) => {
  if (!filesList.length) {
    return <div className="files-list__empty">Нет прикреплённых файлов</div>;
  }

  return (
    <div className="files-list">
      {filesList.map((file) => (
        <div key={file.id} className="files-list__item">
          <div className="files-list__info">
            <div className="files-list__name">{file.displayName}</div>
            <div className="files-list__date">
              Загружен: {format(new Date(file.uploadedAt), 'dd.MM.yyyy HH:mm')}
            </div>
          </div>
          <div className="files-list__actions">
            <DownloadIcon width={28} height={28} onClick={() => onDownload(file.id, file.displayName)} />
            {canDelete && onDelete && (
              <DeleteIcon width={28} height={28} onClick={() => onDelete(file.id)} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};