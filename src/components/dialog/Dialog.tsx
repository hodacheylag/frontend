import { FC } from 'react';
import classnames from 'classnames';
import { DialogProps } from './DialogProps';
import { Button } from '../button';
import './dialogStyles.scss';

export const Dialog: FC<DialogProps> = (props) => {
  const { title, className, onCancel, onSave, open = false, children } = props;

  if (!open) return null;

  return (
    <div className="dialog" onClick={onCancel}>
      <div
        className={classnames('dialog__paper', className)}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <h4 className="dialog__header">{title}</h4>
        <div className="dialog__body">{children}</div>
        <div className="dialog__footer">
          <Button type="primary" text="Сохранить" onClick={onSave} />
          <Button text="Отмена" onClick={onCancel} />
        </div>
      </div>
    </div>
  );
};