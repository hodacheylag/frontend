import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WidgetLayout } from '../../components/layouts';
import { TextField } from '../../components/textField';
import { Button } from '../../components/button';
import { DropDown } from '../../components/dropDown';
import { RoutesPaths } from '../../constants/commonConstants';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxToolkitHooks';
import { signUp } from '../../services';
import './registrationPageStyles.scss';

export const RegistrationPage: FC = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [role, setRole] = useState('viewer'); // по умолчанию viewer
  const [error, setError] = useState('');

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, userError } = useAppSelector((state) => state.user);

  const registrationHandler = () => {
    setError('');

    // Валидация на фронтенде
    if (!login || !password) {
      setError('Заполните логин и пароль');
      return;
    }
    if (password !== repeatPassword) {
      setError('Пароли не совпадают');
      return;
    }

    dispatch(signUp({ login, password, role })).then((res) => {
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
          <DropDown
            label="Роль"
            items={[
              { text: 'Пользователь (viewer)', value: 'viewer' },
              { text: 'Менеджер (manager)', value: 'manager' },
              { text: 'Администратор (admin)', value: 'admin' }
            ]}
            selectedChanged={(val) => setRole(val)}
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