import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WidgetLayout } from '../../components/layouts';
import { TextField } from '../../components/textField';
import { Button } from '../../components/button';
import { RoutesPaths } from '../../constants/commonConstants';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { signUp } from '../../services';
import './registrationPageStyles.scss';

export const RegistrationPage: FC = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState('');

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, userError } = useAppSelector((state) => state.user);

  const registrationHandler = () => {
    setError('');

    if (!login || !password) {
      setError('Заполните логин и пароль');
      return;
    }
    if (password !== repeatPassword) {
      setError('Пароли не совпадают');
      return;
    }

    // Всегда регистрируем как viewer
    dispatch(signUp({ login, password, role: 'viewer' })).then((res) => {
      if (res.meta.requestStatus === 'fulfilled') {
        navigate(`/${RoutesPaths.Login}`);
      }
    });
  };

  const goToLogin = () => {
    navigate(`/${RoutesPaths.Login}`);
  };

  return (
    <WidgetLayout>
      <div className="reg-page__form">
        <h3 className="reg-page__title">Регистрация</h3>
        <div className="reg-page__fields">
          <TextField
            labelText="Логин"
            value={login}
            onChange={setLogin}
          />
          <TextField
            labelText="Пароль"
            value={password}
            type="password"
            onChange={setPassword}
          />
          <TextField
            labelText="Повторите пароль"
            value={repeatPassword}
            type="password"
            onChange={setRepeatPassword}
          />
          {(error || userError) && (
            <span className="reg-page__error">{error || userError}</span>
          )}
        </div>
        <div className="reg-page__actions">
          <Button 
            text={loading ? 'Загрузка...' : 'Зарегистрироваться'} 
            onClick={registrationHandler} 
            type="primary" 
          />
          <Button text="Войти" onClick={goToLogin} type="secondary" />
        </div>
      </div>
    </WidgetLayout>
  );
};