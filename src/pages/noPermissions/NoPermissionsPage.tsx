import { FC } from 'react';
import { WidgetLayout } from '../../components/layouts';

export const NoPermissionsPage: FC = () => {
  return (
    <WidgetLayout>
      <h3>У вас недостаточно прав для работы с системой.</h3>
      <h4>Пожалуйста, ожидайте, пока администратор рассмотрит Вашу заявку на работу с системой</h4>
    </WidgetLayout>
  );
};