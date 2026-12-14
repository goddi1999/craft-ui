import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { STICKY_PROGRESSIVE_BLUR_IMAGES } from './sticky-progressive-blur.data'
import type { StickyProgressiveBlurProps } from './sticky-progressive-blur.types'

import './sticky-progressive-blur.css'

const EDGES = { top: ['top'], bottom: ['bottom'], both: ['top', 'bottom'] } as const

/**
 * A sticky stack of `backdrop-filter` layers, each with a stronger blur and a shorter mask,
 * fades the top, the bottom or both edges of the viewport into a progressive blur that images
 * scroll through.
 */
export function StickyProgressiveBlur({
  images = STICKY_PROGRESSIVE_BLUR_IMAGES,
  tag = 'Craft of UI',
  heading = 'Bringing clarity to the art of UI development',
  description = 'You want to build exceptional user interfaces, I want to empower you to do so.',
  ctaLabel = 'Start seeing clearly',
  ctaHref = 'https://craftofui.dev',
  position = 'bottom',
  align = 'start',
  layers = 5,
  blur = 40,
  mask = 45,
  fade = false,
  saturate = 0.1,
  padding = 50,
  imageSize,
  gap = 96,
  radius = 6,
  debug = false,
  className,
  style,
  ...props
}: StickyProgressiveBlurProps) {
  const layerCount = Math.max(1, Math.round(layers))
  const rootStyle = {
    '--spb-layers': layerCount,
    '--spb-blur-max': blur,
    '--spb-mask-stop': mask,
    '--spb-saturate': saturate,
    '--spb-padding': padding,
    '--spb-gap': `${gap}px`,
    '--spb-radius': `${radius}px`,
    ...(imageSize === undefined ? null : { '--spb-img-size': `${imageSize}px` }),
    ...style,
  } as CSSProperties

  return (
    <div
      {...props}
      data-slot="sticky-progressive-blur"
      data-position={position}
      data-align={align}
      data-fade={fade || undefined}
      data-debug={debug}
      className={cn(className)}
      style={rootStyle}
    >
      <div data-slot="sticky-progressive-blur-header" className="spb__header">
        <div data-slot="sticky-progressive-blur-intro" className="spb__intro">
          {tag ? (
            <h2 data-slot="sticky-progressive-blur-tag" className="spb__tag">
              {tag}
            </h2>
          ) : null}
          <p data-slot="sticky-progressive-blur-heading" className="spb__heading">
            {heading}
          </p>
          {description ? (
            <p data-slot="sticky-progressive-blur-description" className="spb__description">
              {description}
            </p>
          ) : null}
          {ctaLabel ? (
            <a
              data-slot="sticky-progressive-blur-cta"
              className="spb__cta"
              href={ctaHref}
              target="_blank"
              rel="noreferrer"
            >
              {ctaLabel}
            </a>
          ) : null}
        </div>
        <div className="spb__label" aria-hidden="true" />
        <ul data-slot="sticky-progressive-blur-images" className="spb__images">
          {images.map((src) => (
            <li key={src} data-slot="sticky-progressive-blur-image">
              <img src={src} alt="" loading="lazy" />
            </li>
          ))}
        </ul>
        {EDGES[position].map((edge) => (
          <div
            key={edge}
            data-slot="sticky-progressive-blur-overlay"
            data-edge={edge}
            className="spb__blur"
            aria-hidden="true"
          >
            {Array.from({ length: layerCount }, (_, index) => (
              <div key={index} style={{ '--i': index + 1 } as CSSProperties} />
            ))}
            {fade ? <span className="spb__fade" /> : null}
          </div>
        ))}
      </div>
    </div>
  )
}
