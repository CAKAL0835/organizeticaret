
interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  /** "white": koyu zeminlerde beyaz yazı kullanır */
  variant?: 'default' | 'white';
  showText?: boolean;
}

export function LogoMark({ className = 'h-10' }: { className?: string; variant?: 'default' | 'white' }) {
  return <img src="/brand/mark.png" alt="WillToYou" className={`${className} w-auto object-contain select-none`} draggable={false} />;
}

export default function Logo({ size = 'medium', variant = 'default', showText = true }: LogoProps) {
  const mark = size === 'small' ? 'h-9' : size === 'large' ? 'h-16' : 'h-12';
  const word = size === 'small' ? 'h-4' : size === 'large' ? 'h-7' : 'h-5';

  return (
    <div className="flex items-center gap-2.5">
      <img src="/brand/mark.png" alt={showText ? '' : 'WillToYou'} aria-hidden={showText} className={`${mark} w-auto select-none`} draggable={false} />
      {showText && (
        <img
          src={variant === 'white' ? '/brand/wordmark-white.png' : '/brand/wordmark.png'}
          alt="WillToYou"
          className={`${word} w-auto select-none`}
          draggable={false}
        />
      )}
    </div>
  );
}
