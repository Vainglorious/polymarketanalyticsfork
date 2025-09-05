'use client';

import * as React from 'react';
import { track } from '@vercel/analytics';

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  event: string;
  eventProps?: Record<string, any>;
};

export function TrackedExternalLink({
  event,
  eventProps,
  onClick,
  ...rest
}: Props) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        // fire analytics AFTER any user handler
        track(event, eventProps);
      }}
    />
  );
}