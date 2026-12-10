import type { SVGProps } from 'react';

const CvIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg fill="#000000" width="800px" height="800px" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path
      d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V9h5.5L13 3.5ZM8 12v1.5h8V12H8Zm0 3v1.5h8V15H8Zm0 3v1.5h5V18H8Z"
      fillRule="evenodd"
    />
  </svg>
);

export default CvIcon;
