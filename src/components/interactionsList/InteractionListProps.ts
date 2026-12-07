import { Interaction } from '../../types/models';

export interface InteractionListProps {
  interactionsList: Interaction[];
  onEdit?: (interaction: Interaction) => void;
  onDelete?: (id: number) => void;
  canEdit: boolean;
}