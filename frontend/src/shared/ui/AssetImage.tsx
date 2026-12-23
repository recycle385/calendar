'use client'

import type { ComponentProps } from 'react'
import { hideUnavailableAsset } from '../assets/assetUrl'

export function AssetImage(props: Omit<ComponentProps<'img'>, 'onError'>) {
  return <img {...props} onError={hideUnavailableAsset} />
}
