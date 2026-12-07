import { FC } from 'react';

interface IconProps {
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
}

export const DeleteIcon: FC<IconProps> = (props) => {
  const { className, color = '#EE4234', height = 24, width = 24, onClick } = props;

  return (
    <svg
      fill={color}
      width={width}
      height={height}
      className={className}
      onClick={onClick}
      viewBox="0 0 1024 1024"
      xmlns="http://www.w3.org/2000/svg"
      style={{ cursor: 'pointer' }}
    >
      <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m-213.333333 384v85.333334h426.666666v-85.333334H298.666667z" />
    </svg>
  );
};