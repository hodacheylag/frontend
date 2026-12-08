import { Interaction } from '../../types/models';

export interface InteractionsListProps {
  interactionsList: Interaction[];
  onItemClick?: (id: number) => void;
  onItemEdit?: (id: number) => void;
  onItemDelete?: (id: number) => void;
  selectedInteractionId?: number;
}