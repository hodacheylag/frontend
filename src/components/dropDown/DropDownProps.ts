export interface DropDownItem {
  text: string;
  value: string;
}

export interface DropDownProps {
  items: Array<DropDownItem>;
  label?: string;
  selectedChanged?: (value: string) => void;
  className?: string;
}