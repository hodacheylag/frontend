import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WidgetLayout } from '../../components/layouts';
import { TextField } from '../../components/textField';
import { Button } from '../../components/button';
import { RoutesPaths } from '../../constants/commonConstants';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { signIn } from '../../services';
import './loginPageStyles.scss';

export const LoginPage: FC = () => {
  const [login, setLogin] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { accessToken, role, userError } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (accessToken) {
      if (role === 'viewer' || !role) {
        navigate(`/${RoutesPaths.NoPermissions}`);
      } else {
        navigate(`/${RoutesPaths.Clients}`);
      }
    }
  }, [accessToken, role, navigate]);

  const loginHandler = () => {
    dispatch(signIn({ login, password }));
  };

  const toRegistrationHandler = () => {
    navigate(`/${RoutesPaths.Registration}`);
  };

  return (
    <WidgetLayout>
      <div className="login-page__form">
        <h3 className="login-page__title">Вход</h3>
        <div className="login-page__fields">
          <TextField
            labelText="Логин"
            value={login}
            onChange={(val) => setLogin(val)}
          />
          <TextField
            labelText="Пароль"
            value={password}
            type="password"
            onChange={(val) => setPassword(val)}
            info={userError ?? ''}
            infoType="error"
          />
        </div>
        <div className="login-page__actions">
          <Button text="Войти" onClick={loginHandler} type="primary" />
          <Button
            text="Зарегистрироваться"
            onClick={toRegistrationHandler}
            type="secondary"
          />
        </div>
      </div>
    </WidgetLayout>
  );
};