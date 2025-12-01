import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface CharacterAvatarProps {
  character: {
    bodyType: 'type1' | 'type2' | 'type3';
    skinColor: string;
    hairStyle: string;
    hairColor: string;
    eyeColor: string;
    outfit: string;
  };
  equipment?: {
    hat?: string;
    weapon?: string;
    accessory?: string;
  };
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animate?: boolean;
  className?: string;
}

// SVG 身體模板
const bodyTemplates = {
  type1: (skinColor: string) => `
    <ellipse cx="50" cy="85" rx="20" ry="25" fill="${skinColor}"/>
    <circle cx="50" cy="35" r="25" fill="${skinColor}"/>
  `,
  type2: (skinColor: string) => `
    <rect x="30" y="60" width="40" height="50" rx="10" fill="${skinColor}"/>
    <circle cx="50" cy="35" r="25" fill="${skinColor}"/>
  `,
  type3: (skinColor: string) => `
    <ellipse cx="50" cy="80" rx="25" ry="30" fill="${skinColor}"/>
    <circle cx="50" cy="35" r="25" fill="${skinColor}"/>
  `,
};

// 髮型 SVG
const hairStyles: Record<string, (color: string) => string> = {
  short: (color) => `
    <path d="M25,35 Q50,5 75,35 Q75,20 50,15 Q25,20 25,35" fill="${color}"/>
  `,
  long: (color) => `
    <path d="M25,35 Q50,5 75,35 Q75,20 50,15 Q25,20 25,35" fill="${color}"/>
    <path d="M25,35 Q20,60 25,85 L30,85 Q28,55 30,35" fill="${color}"/>
    <path d="M75,35 Q80,60 75,85 L70,85 Q72,55 70,35" fill="${color}"/>
  `,
  spiky: (color) => `
    <path d="M30,30 L25,10 L35,25 L40,5 L50,20 L60,5 L65,25 L75,10 L70,30 Q50,15 30,30" fill="${color}"/>
  `,
  curly: (color) => `
    <circle cx="30" cy="25" r="12" fill="${color}"/>
    <circle cx="50" cy="18" r="14" fill="${color}"/>
    <circle cx="70" cy="25" r="12" fill="${color}"/>
    <circle cx="40" cy="15" r="10" fill="${color}"/>
    <circle cx="60" cy="15" r="10" fill="${color}"/>
  `,
  ponytail: (color) => `
    <path d="M25,35 Q50,5 75,35 Q75,20 50,15 Q25,20 25,35" fill="${color}"/>
    <ellipse cx="78" cy="50" rx="8" ry="20" fill="${color}"/>
  `,
  bald: () => '',
};

// 眼睛 SVG
const eyesSvg = (color: string) => `
  <ellipse cx="40" cy="38" rx="5" ry="6" fill="white"/>
  <ellipse cx="60" cy="38" rx="5" ry="6" fill="white"/>
  <circle cx="41" cy="39" r="3" fill="${color}"/>
  <circle cx="61" cy="39" r="3" fill="${color}"/>
  <circle cx="42" cy="38" r="1" fill="white"/>
  <circle cx="62" cy="38" r="1" fill="white"/>
`;

// 嘴巴 SVG
const mouthSvg = `
  <path d="M42,50 Q50,56 58,50" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
`;

// 裝備 SVG
const equipmentSvg: Record<string, string> = {
  'basic-cap': '<rect x="30" y="8" width="40" height="12" rx="2" fill="#4A5568"/><rect x="25" y="18" width="50" height="4" rx="2" fill="#4A5568"/>',
  'wizard-hat': '<path d="M50,0 L30,25 L70,25 Z" fill="#6B46C1"/><ellipse cx="50" cy="25" rx="22" ry="5" fill="#553C9A"/><circle cx="50" cy="5" r="3" fill="#F6E05E"/>',
  'crown': '<path d="M28,18 L32,8 L40,15 L50,5 L60,15 L68,8 L72,18 Z" fill="#F6AD55"/><rect x="28" y="18" width="44" height="8" fill="#ED8936"/><circle cx="36" cy="22" r="2" fill="#E53E3E"/><circle cx="50" cy="22" r="2" fill="#38A169"/><circle cx="64" cy="22" r="2" fill="#3182CE"/>',
  'santa-hat': '<path d="M30,25 Q50,-5 80,20 L75,25 Q55,5 35,25 Z" fill="#C53030"/><ellipse cx="30" cy="25" rx="8" ry="4" fill="white"/><circle cx="80" cy="18" r="5" fill="white"/>',
  'wooden-wand': '<rect x="80" y="50" width="25" height="4" rx="2" fill="#8B4513" transform="rotate(-30 80 50)"/>',
  'crystal-staff': '<rect x="80" y="45" width="30" height="5" rx="2" fill="#805AD5" transform="rotate(-30 80 50)"/><circle cx="105" cy="35" r="6" fill="#D6BCFA"/>',
  'fire-sword': '<path d="M80,55 L110,25 L108,23 L78,53 Z" fill="#718096"/><path d="M108,27 L112,15 L106,19 Z" fill="#F56565"/>',
};

// 服裝 SVG
const outfitSvg: Record<string, string> = {
  'basic-robe': '<rect x="32" y="62" width="36" height="45" rx="8" fill="#4A5568"/>',
  'forest-cloak': '<path d="M25,60 L50,55 L75,60 L75,105 L50,110 L25,105 Z" fill="#276749"/><path d="M35,60 L50,55 L65,60 L65,105 L50,110 L35,105 Z" fill="#2F855A"/>',
  'knight-armor': '<rect x="30" y="60" width="40" height="50" rx="5" fill="#718096"/><rect x="35" y="65" width="30" height="20" rx="3" fill="#A0AEC0"/><rect x="40" y="88" width="20" height="20" rx="2" fill="#718096"/>',
  'legendary-robe': '<path d="M25,60 L50,55 L75,60 L78,108 L50,115 L22,108 Z" fill="#6B46C1"/><path d="M35,60 L50,55 L65,60 L67,105 L50,112 L33,105 Z" fill="#805AD5"/><circle cx="50" cy="75" r="5" fill="#F6E05E"/>',
};

export function CharacterAvatar({
  character,
  equipment,
  size = 'md',
  animate = true,
  className = '',
}: CharacterAvatarProps) {
  const sizeMap = {
    sm: 60,
    md: 100,
    lg: 150,
    xl: 200,
  };

  const svgSize = sizeMap[size];

  // 建構 SVG 內容
  const svgContent = useMemo(() => {
    const body = bodyTemplates[character.bodyType](character.skinColor);
    const hair = hairStyles[character.hairStyle]?.(character.hairColor) || '';
    const eyes = eyesSvg(character.eyeColor);
    
    // 裝備圖層
    const hatEquip = equipment?.hat ? (equipmentSvg[equipment.hat] || '') : '';
    const weaponEquip = equipment?.weapon ? (equipmentSvg[equipment.weapon] || '') : '';
    const outfitEquip = outfitSvg[character.outfit] || outfitSvg['basic-robe'];

    return `
      ${body}
      ${outfitEquip}
      ${eyes}
      ${mouthSvg}
      ${hair}
      ${hatEquip}
      ${weaponEquip}
    `;
  }, [character, equipment]);

  if (animate) {
    return (
      <motion.div
        className={className}
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' as const }}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 100 120"
          xmlns="http://www.w3.org/2000/svg"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      </motion.div>
    );
  }

  return (
    <div className={className}>
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 100 120"
        xmlns="http://www.w3.org/2000/svg"
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  );
}

// 預設角色
export const defaultCharacter = {
  bodyType: 'type1' as const,
  skinColor: '#FFDAB9',
  hairStyle: 'short',
  hairColor: '#8B4513',
  eyeColor: '#4A5568',
  outfit: 'basic-robe',
};

export default CharacterAvatar;
