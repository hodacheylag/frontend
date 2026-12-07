import { FC } from 'react';

interface IconProps {
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
  onClick?: () => void;
}

export const UserIcon: FC<IconProps> = (props) => {
  const { className, color = '#FFFFFF', height = 24, width = 24, onClick } = props;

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
      <path d="M512 512m-512 0a512 512 0 1 0 1024 0 512 512 0 1 0-1024 0Z" fill="#D9D9D9"/>
      <path d="M504.704 512.853333c-78.634667 0-140.8-58.197333-140.8-128.426666 0-70.186667 64-128.426667 140.8-128.426667 76.8 0 140.8 58.24 140.8 128.426667 0 70.229333-62.208 128.426667-140.8 128.426666zM266.922667 768C261.546667 768 256 762.88 256 757.76c0-128.426667 115.2-232.96 256-232.96s256 104.533333 256 232.96c0 5.12-5.504 10.24-10.965333 10.24" />
    </svg>
  );
};
 