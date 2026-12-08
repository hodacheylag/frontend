import { FC } from 'react';
import { format } from 'date-fns';
import { EditIcon, DeleteIcon } from '../../assets/icons';
import { InteractionsListProps } from './InteractionsListProps';
import './interactionsListStyles.scss';

export const InteractionsList: FC<InteractionsListProps> = ({
  interactionsList,
  onItemClick,
  onItemEdit,
  onItemDelete,
  selectedInteractionId
}) => {
  if (!interactionsList.length) {
    return <div className="interactions-list__empty">Нет взаимодействий</div>;
  }

  return (
    <div className="interactions-list">
      {interactionsList.map((interaction) => (
        <div
          key={interaction.id}
          className={`interactions-list__item ${selectedInteractionId === interaction.id ? 'active' : ''}`}
          onClick={() => onItemClick && onItemClick(interaction.id)}
        >
          <div className="interactions-list__info">
            <span className="interactions-list__type">{interaction.type}</span>
            <span className="interactions-list__date">
              {format(new Date(interaction.interactionDate), 'dd.MM.yyyy HH:mm')}
            </span>
          </div>
          <div className="interactions-list__actions">
            {onItemEdit && (
              <EditIcon
                width={16}
                height={16}
                onClick={(e) => {
                  e.stopPropagation();
                  onItemEdit(interaction.id);
                }}
              />
            )}
            {onItemDelete && (
              <DeleteIcon
                width={16}
                height={16}
                onClick={(e) => {
                  e.stopPropagation();
                  onItemDelete(interaction.id);
                }}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};