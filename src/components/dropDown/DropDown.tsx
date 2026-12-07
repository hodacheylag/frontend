import { ChangeEvent, FC } from 'react';
import { DropDownProps } from './DropDownProps';
import './dropDownStyles.scss';

export const DropDown: FC<DropDownProps> = ({ items, label, selectedChanged, className }) => {
  const changeHandler = (e: ChangeEvent<HTMLSelectElement>) => {
    if (selectedChanged) selectedChanged(e.target.value);
  };

  return (
    <div className={`drop-down ${className || ''}`}>
      {label && <label className="drop-down__lbl">{label}</label>}
      <select className="drop-down__select" onChange={changeHandler}>
        <option value="">-- Не привязывать --</option>
        {items.map((item, idx) => (
          <option key={idx} value={item.value}>{item.text}</option>
        ))}
      </select>
    </div>
  );
};