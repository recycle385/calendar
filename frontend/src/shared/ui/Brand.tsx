import Link from 'next/link';
import { assetUrl } from "../assets/assetUrl";

import { AssetImage } from './AssetImage';

export function Brand() {
  return (
    <Link className="inline-flex shrink-0 items-center" href="/" aria-label="moim 홈">
      <AssetImage
        className="h-8 w-auto object-contain"
        src={assetUrl("main/icons/moim-logo.webp")}
        alt=""
      />
      <AssetImage
        className="ml-[5px] h-[27px] w-auto object-contain"
        src={assetUrl("main/icons/moim-logo-text.webp")}
        alt="moim"
      />
    </Link>
  );
}
