import { ChangeEvent, FC } from 'react';
import classnames from 'classnames';
import { TextFieldProps } from './TextFieldProps';
import './textFieldStyles.scss';

export const TextField: FC<TextFieldProps> = (props) => {
  const {
    info,
    infoType = 'info',
    labelText,
    lblWeight,
    onChange,
    type = 'text',
    value = ''
  } = props;

  const changeValueHandler = (event: ChangeEvent<HTMLInputElement>) => {
    onChange && onChange(event.target.value);
  };

  return (
    <div className="container">
      <label className={classnames('container__lbl', {
        'container__lbl_strong': lblWeight === 'strong'
      })}>
        {labelText}
      </label>
      <input
        className="container__input"
        type={type}
        value={value}
        onChange={changeValueHandler}
      />
      {info && (
        <span className={classnames('container__info', {
          'container__info_info': infoType === 'info',
          'container__info_error': infoType === 'error',
          'container__info_success': infoType === 'success'
        })}>
          {info}
        </span>
      )}
    </div>
  );
};