import { FC } from 'react';
import { UsersListProps } from './UsersListProps';
import { Button } from '../button';
import './usersListStyles.scss';

export const UsersList: FC<UsersListProps> = ({
  users,
  onSetAdminRole,
  onSetManagerRole,
  onSetViewerRole
}) => {
  if (!users.length) {
    return <div className="users-list__empty">Нет пользователей</div>;
  }

  return (
    <div className="users-list">
      {users.map((user) => (
        <div key={user.id} className="users-list__item">
          <div className="users-list__info">
            <span><strong>Логин:</strong> {user.login}</span>
            {/* <span><strong>Пароль:</strong> {user.password}</span> */}
            <span><strong>Роль:</strong> {user.role}</span>
          </div>
          <div className="users-list__actions">
            <Button text="Админ" type="primary" onClick={() => onSetAdminRole(user.id)} />
            <Button text="Менеджер" type="primary" onClick={() => onSetManagerRole(user.id)} />
            <Button text="Только просмотр" type="secondary" onClick={() => onSetViewerRole(user.id)} />
          </div>
        </div>
      ))}
    </div>
  );
};