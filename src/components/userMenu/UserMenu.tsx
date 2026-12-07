import { FC, useState } from 'react';
import classnames from 'classnames';
import { UserMenuProps } from './UserMenuProps';
import { UserIcon } from '../../assets/icons';
import './userMenuStyles.scss';

export const UserMenu: FC<UserMenuProps> = ({ items }) => {
  const [show, setShow] = useState<boolean>(false);

  const showMenuHandler = () => {
    setShow((prev) => !prev);
  };

  return (
    <div className="user-menu">
      <div className="user-menu__icon" onClick={showMenuHandler}>
        <UserIcon width={40} height={40} color="#1e5fda" />
      </div>
      {show && (
        <>
          <div className="user-menu__menu">
            {items.map((item) => (
              <span
                key={item.id}
                className="user-menu__menu-item"
                onClick={() => {
                  item.action();
                  setShow(false);
                }}
              >
                {item.label}
              </span>
            ))}
          </div>
          <div className="user-menu__underlay" onClick={showMenuHandler} />
        </>
      )}
    </div>
  );
};