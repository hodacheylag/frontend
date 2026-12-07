import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutProps } from './LayoutProps';
import { UserMenu } from '../../userMenu';
import { useAppDispatch, useAppSelector } from '../../../hooks/reduxToolkitHooks';
import { logOut } from '../../../store/slices/userSlice';
import { RoutesPaths } from '../../../constants/commonConstants';
import { LogoIcon } from '../../../assets/icons';
import './layoutStyles.scss';

export const Layout: FC<LayoutProps> = ({ children, title = 'CRM для клиентов' }) => {
  const { role, userName } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const logOutHandler = () => {
    dispatch(logOut());
    navigate(`/${RoutesPaths.Login}`);
  };

  const goToAdministrationHandler = () => {
    navigate(`/${RoutesPaths.Administration}`);
  };

  const menuItems = [
    ...(role === 'admin'
      ? [{ id: 'admin', label: 'Администрирование', action: goToAdministrationHandler }]
      : []),
    { id: 'exit', label: `Выйти (${userName ?? 'гость'})`, action: logOutHandler }
  ];

  return (
    <div className="layout">
      <div className="layout__header">
        <div className="layout__logo">
          <LogoIcon width={32} height={32} color="#FFFFFF" />
        </div>
        <div className="layout__title">{title}</div>
        <div className="layout__user-menu">
          <UserMenu items={menuItems} />
        </div>
      </div>
      <div className="layout__body">{children}</div>
    </div>
  );
};