import { UserDto } from '../../types/models';

export interface UsersListProps {
  users: UserDto[];
  onSetAdminRole: (id: number) => void;
  onSetManagerRole: (id: number) => void;
  onSetViewerRole: (id: number) => void;
}