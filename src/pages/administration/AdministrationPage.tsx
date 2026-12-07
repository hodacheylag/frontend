import { FC, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layouts';
import { UsersList } from '../../components/usersList';
import { Button } from '../../components/button';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { getUsers, setUserRole } from '../../services';
import { RoutesPaths } from '../../constants/commonConstants';
import './administrationPageStyles.scss';

export const AdministrationPage: FC = () => {
  const { users } = useAppSelector((state) => state.administration);
  const { accessToken, role } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!accessToken) {
      navigate(`/${RoutesPaths.Login}`);
    } else if (role !== 'admin') {
      navigate(`/${RoutesPaths.NoPermissions}`);
    } else {
      dispatch(getUsers());
    }
  }, [accessToken, role, navigate, dispatch]);

  const setAdminRoleHandler = (id: number) => {
    dispatch(setUserRole({ userId: id, roleName: 'admin' }));
  };

  const setManagerRoleHandler = (id: number) => {
    dispatch(setUserRole({ userId: id, roleName: 'manager' }));
  };

  const setViewerRoleHandler = (id: number) => {
    dispatch(setUserRole({ userId: id, roleName: 'viewer' }));
  };

  return (
    <Layout title="Администрирование">
      <div className="admin-page">
        <Button 
          text="На главную" 
          type="secondary" 
          onClick={() => navigate(`/${RoutesPaths.Clients}`)} 
        />
        <h2>Пользователи системы</h2>
        <UsersList
          users={users}
          onSetAdminRole={setAdminRoleHandler}
          onSetManagerRole={setManagerRoleHandler}
          onSetViewerRole={setViewerRoleHandler}
        />
      </div>
    </Layout>
  );
};