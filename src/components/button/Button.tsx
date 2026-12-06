import { FC } from 'react';
import classnames from 'classnames';
import { ButtonProps } from './ButtonProps';
import './buttonStyles.scss';

export const Button: FC<ButtonProps> = (props) => {
  const { onClick, text, type, className } = props;

  return (
    <div
      onClick={onClick}
      className={classnames('button', className, {
        'button_primary': type === 'primary',
        'button_secondary': type === 'secondary'
      })}
    >
      {text}
    </div>
  );
};