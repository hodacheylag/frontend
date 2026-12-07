import { FC } from 'react';

interface IconProps {
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
}

export const EditIcon: FC<IconProps> = (props) => {
  const { className, color = '#555555', height = 24, width = 24, onClick } = props;

  return (
    <svg
      fill={color}
      width={width}
      height={height}
      className={className}
      onClick={onClick}
      viewBox="0 0 1024 1024"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M396.8 543.808V627.2h83.392l371.2-371.2L768 172.608l-371.2 371.2zM320 512l448-448 192 192-448 448H320V512z m499.2 371.2V512H896v448H64V128h448v76.8H140.8v678.4h678.4z" />
    </svg>
  );
};