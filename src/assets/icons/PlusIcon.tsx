import { FC } from 'react';

interface IconProps {
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
}

export const PlusIcon: FC<IconProps> = (props) => {
  const { className, color = '#555555', height = 20, width = 20, onClick } = props;

  return (
    <svg
      fill={color}
      width={width}
      height={height}
      className={className}
      onClick={onClick}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      style={{ cursor: 'pointer' }}
    >
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
    </svg>
  );
};