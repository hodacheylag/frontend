import { FC } from 'react';
import { format } from 'date-fns';
import { InteractionListProps } from './InteractionListProps';
import './interactionListStyles.scss';

export const InteractionList: FC<InteractionListProps> = ({
  interactionsList,
  onEdit,
  onDelete,
  canEdit
}) => {
  if (!interactionsList.length) {
    return <div className="interaction-list__empty">Нет взаимодействий</div>;
  }

  return (
    <div className="interaction-list">
      {interactionsList.map((interaction) => (
        <div key={interaction.id} className="interaction-list__item">
          <div className="interaction-list__info">
            <div className="interaction-list__type">{interaction.type}</div>
            <div className="interaction-list__date">
              {format(new Date(interaction.interactionDate), 'dd.MM.yyyy HH:mm')}
            </div>
            <div className="interaction-list__desc">{interaction.description}</div>
            <div className="interaction-list__result">Результат: {interaction.result}</div>
          </div>
          {canEdit && (
            <div className="interaction-list__actions">
              <button onClick={() => onEdit && onEdit(interaction)}>✏️</button>
              <button onClick={() => onDelete && onDelete(interaction.id)}>🗑️</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};