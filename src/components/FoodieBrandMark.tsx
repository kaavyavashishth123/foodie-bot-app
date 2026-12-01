import { useState } from 'react';
import type { ArtMotif, MenuItem } from '../data/restaurantData';

export function FoodieLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Chat bubble frame in ember orange */}
      <path
        d="M8 6H32C34.2091 6 36 7.79086 36 10V26C36 28.2091 34.2091 30 32 30H18L10 36V30H8C5.79086 30 4 28.2091 4 26V10C4 7.79086 5.79086 6 8 6Z"
        fill="#E85D2A"
      />
      {/* Warm ivory culinary cloche dome */}
      <path
        d="M11 22C11 16.4772 15.0294 12 20 12C24.9706 12 29 16.4772 29 22H11Z"
        fill="#FFFDF9"
      />
      {/* Cloche handle */}
      <circle cx="20" cy="10.2" r="1.6" fill="#FFFDF9" />
      {/* Serving tray base */}
      <rect x="9.5" y="23.5" width="21" height="2" rx="1" fill="#FFFDF9" />
      {/* Sage green leaf / AI spark accent inside dome */}
      <path
        d="M20 15.2C20.9 16.6 22.3 17.4 23.8 17.8C22.3 18.2 20.9 19 20 20.4C19.1 19 17.7 18.2 16.2 17.8C17.7 17.4 19.1 16.6 20 15.2Z"
        fill="#3A7D5C"
      />
    </svg>
  );
}

function CulinaryArtIllustration({ motif, dietary }: { motif: ArtMotif; dietary: MenuItem['dietary'] }) {
  const accent = dietary === 'Vegetarian' ? '#3A7D5C' : '#E85D2A';
  const secondary = '#FF7849';

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4ECE0] via-[#FAF6F0] to-[#EFE5D5] p-6">
      <svg
        viewBox="0 0 240 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full max-w-[210px]"
        aria-hidden="true"
      >
        {/* Stoneware plate base */}
        <ellipse cx="120" cy="96" rx="78" ry="54" fill="#FFFDF9" stroke="#DFD4C4" strokeWidth="2" />
        <ellipse cx="120" cy="94" rx="60" ry="40" fill="#FAF6F0" stroke="#EAE0D0" strokeWidth="1.2" />

        {motif === 'paneer-sandwich' && (
          <g>
            <path d="M74 102L116 64L162 94L120 130Z" fill="#E9B872" stroke="#231A14" strokeWidth="2" strokeLinejoin="round" />
            <path d="M84 102L118 72L152 94L118 122Z" fill="#FFFDF9" />
            <rect x="98" y="86" width="24" height="14" rx="2" transform="rotate(-12 98 86)" fill="#F3D68C" stroke="#C88A36" strokeWidth="1.5" />
            <path d="M90 105C105 97 125 97 142 103" stroke="#3A7D5C" strokeWidth="4" strokeLinecap="round" />
            <circle cx="152" cy="76" r="10" fill="#3A7D5C" fillOpacity="0.2" stroke="#3A7D5C" strokeWidth="1.5" />
          </g>
        )}

        {motif === 'tandoori-skewers' && (
          <g>
            <line x1="64" y1="122" x2="176" y2="68" stroke="#5C4D43" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="82" y="96" width="20" height="16" rx="4" transform="rotate(-26 82 96)" fill="#E85D2A" stroke="#231A14" strokeWidth="1.6" />
            <rect x="110" y="82" width="20" height="16" rx="4" transform="rotate(-26 110 82)" fill="#FF7849" stroke="#231A14" strokeWidth="1.6" />
            <rect x="138" y="69" width="20" height="16" rx="4" transform="rotate(-26 138 69)" fill="#E85D2A" stroke="#231A14" strokeWidth="1.6" />
            <circle cx="145" cy="112" r="15" fill="#EAF3ED" stroke="#3A7D5C" strokeWidth="1.5" />
            <path d="M139 112C143 108 148 108 152 112" stroke="#3A7D5C" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {motif === 'cauliflower' && (
          <g>
            <circle cx="104" cy="92" r="16" fill="#E85D2A" fillOpacity="0.88" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="128" cy="84" r="14" fill="#F29E4C" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="136" cy="105" r="15" fill="#E85D2A" fillOpacity="0.9" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="110" cy="108" r="13" fill="#FF7849" stroke="#231A14" strokeWidth="1.5" />
            <path d="M116 68C122 60 132 62 134 70C125 74 119 72 116 68Z" fill="#3A7D5C" />
            <path d="M90 80C94 74 102 75 104 82" stroke="#3A7D5C" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {motif === 'palak' && (
          <g>
            <ellipse cx="115" cy="96" rx="42" ry="27" fill="#3A7D5C" stroke="#231A14" strokeWidth="1.6" />
            <rect x="96" y="84" width="14" height="12" rx="2" fill="#FFFDF9" stroke="#231A14" strokeWidth="1.4" />
            <rect x="118" y="94" width="14" height="12" rx="2" fill="#FFFDF9" stroke="#231A14" strokeWidth="1.4" />
            <rect x="104" y="102" width="12" height="10" rx="2" fill="#FFFDF9" stroke="#231A14" strokeWidth="1.4" />
            <path d="M148 76C166 78 178 96 168 112C156 122 142 114 148 76Z" fill="#E9C78F" stroke="#231A14" strokeWidth="1.6" />
          </g>
        )}

        {motif === 'pepper-chicken' && (
          <g>
            <ellipse cx="120" cy="95" rx="44" ry="28" fill="#5C4D43" fillOpacity="0.16" />
            <circle cx="102" cy="90" r="12" fill="#B84B24" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="126" cy="86" r="13" fill="#8C381B" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="136" cy="104" r="11" fill="#B84B24" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="112" cy="106" r="12" fill="#D45B2E" stroke="#231A14" strokeWidth="1.5" />
            <circle cx="96" cy="100" r="2" fill="#231A14" />
            <circle cx="124" cy="96" r="2" fill="#231A14" />
            <circle cx="144" cy="92" r="2" fill="#231A14" />
          </g>
        )}

        {motif === 'keema-puff' && (
          <g>
            <path d="M78 106L120 68L164 106L120 124Z" fill="#E6AE63" stroke="#231A14" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M96 98L120 79L144 98" stroke="#9C6425" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M104 106L120 91L136 106" stroke="#9C6425" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="155" cy="76" r="12" fill="#E85D2A" fillOpacity="0.85" stroke="#231A14" strokeWidth="1.4" />
          </g>
        )}

        {motif === 'chocolate-halwa' && (
          <g>
            <ellipse cx="120" cy="96" rx="38" ry="24" fill="#4A2E22" stroke="#231A14" strokeWidth="1.8" />
            <path d="M98 94C108 86 130 86 142 94" stroke="#C98A5B" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="114" cy="90" r="4" fill="#E8B97E" />
            <circle cx="128" cy="98" r="3.5" fill="#E8B97E" />
            <circle cx="120" cy="84" r="3" fill="#FFFDF9" />
          </g>
        )}

        {motif === 'mango-cooler' && (
          <g>
            <rect x="98" y="48" width="44" height="72" rx="8" fill="#FFB338" stroke="#231A14" strokeWidth="1.8" />
            <rect x="98" y="48" width="44" height="14" rx="4" fill="#FFFDF9" fillOpacity="0.45" />
            <line x1="126" y1="34" x2="118" y2="82" stroke="#E85D2A" strokeWidth="3" strokeLinecap="round" />
            <path d="M134 46C142 38 150 42 146 52C140 54 135 51 134 46Z" fill="#3A7D5C" stroke="#231A14" strokeWidth="1.2" />
            <circle cx="112" cy="82" r="5" fill="#FFFDF9" fillOpacity="0.5" />
            <circle cx="125" cy="96" r="6" fill="#FFFDF9" fillOpacity="0.5" />
          </g>
        )}

        {motif === 'masala-chai' && (
          <g>
            <path d="M88 74H146L140 116C139 122 132 126 124 126H110C102 126 95 122 94 116L88 74Z" fill="#C97F4B" stroke="#231A14" strokeWidth="1.8" />
            <path d="M146 82H154C160 82 162 96 153 102H142" stroke="#231A14" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="117" cy="74" rx="29" ry="7" fill="#E7C29E" stroke="#231A14" strokeWidth="1.5" />
            <path d="M108 58C106 52 112 48 110 42" stroke={secondary} strokeWidth="2" strokeLinecap="round" />
            <path d="M122 56C120 50 126 46 124 40" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function DishVisual({
  item,
  className = '',
}: {
  item: MenuItem;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EFE8DC] ${className}`}>
        <img
          src={item.imageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#FAF6F0] ${className}`}>
      <CulinaryArtIllustration motif={item.artMotif} dietary={item.dietary} />
    </div>
  );
}
