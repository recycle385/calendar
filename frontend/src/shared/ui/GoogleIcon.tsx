import { assetUrl } from '../assets/assetUrl'
import { AssetImage } from './AssetImage'

const googleIconUrl = assetUrl('main/icons/google_icon.webp')

interface GoogleIconProps {
  className?: string
}

export function GoogleIcon({ className }: GoogleIconProps) {
  return (
    <AssetImage
      className={`block size-[22px] shrink-0 object-contain${className ? ` ${className}` : ''}`}
      src={googleIconUrl}
      alt=""
      aria-hidden="true"
    />
  )
}
