import { ClientFile } from '../../types/models';

export interface FilesListProps {
  filesList: ClientFile[];
  onDownload: (fileId: number, displayName: string) => void;
  onDelete?: (fileId: number) => void;
  canDelete: boolean;
}