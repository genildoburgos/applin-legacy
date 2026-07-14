import React from 'react';

interface FlagIconProps {
  country: 'BR' | 'US' | 'ES';
  className?: string;
}

export function FlagIcon({ country, className }: FlagIconProps) {
  if (country === 'BR') {
    return (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 504">
        <rect width="720" height="504" fill="#009c3b" />
        <polygon points="360,54 666,252 360,450 54,252" fill="#ffdf00" />
        <circle cx="360" cy="252" r="112.5" fill="#002776" />
        <path d="M247.5,252 A112.5,112.5 0 0,0 472.5,252 A112.5,112.5 0 0,1 247.5,252" fill="#fff" />
      </svg>
    );
  }
  if (country === 'US') {
    return (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 100">
        <rect width="190" height="100" fill="#b22234" />
        <path d="M0,7.69H190M0,23.07H190M0,38.46H190M0,53.84H190M0,69.23H190M0,84.61H190" stroke="#fff" strokeWidth="7.69" />
        <rect width="76" height="53.85" fill="#3c3b6e" />
        <circle cx="10" cy="10" r="1.5" fill="#fff" />
        <circle cx="30" cy="10" r="1.5" fill="#fff" />
        <circle cx="50" cy="10" r="1.5" fill="#fff" />
        <circle cx="20" cy="20" r="1.5" fill="#fff" />
        <circle cx="40" cy="20" r="1.5" fill="#fff" />
        <circle cx="60" cy="20" r="1.5" fill="#fff" />
        <circle cx="10" cy="30" r="1.5" fill="#fff" />
        <circle cx="30" cy="30" r="1.5" fill="#fff" />
        <circle cx="50" cy="30" r="1.5" fill="#fff" />
        <circle cx="20" cy="40" r="1.5" fill="#fff" />
        <circle cx="40" cy="40" r="1.5" fill="#fff" />
        <circle cx="60" cy="40" r="1.5" fill="#fff" />
      </svg>
    );
  }
  if (country === 'ES') {
    return (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 500">
        <rect width="750" height="500" fill="#c11a2a" />
        <rect y="125" width="750" height="250" fill="#fabd00" />
        <rect x="180" y="175" width="60" height="70" rx="30" fill="#c11a2a" stroke="#fabd00" strokeWidth="10" />
        <path d="M180,210 h60" stroke="#fabd00" strokeWidth="10" />
      </svg>
    );
  }
  return null;
}
