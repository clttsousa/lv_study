'use client';

import { createPopper, type Instance, type Placement } from '@popperjs/core';
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type TooltipProps = {
  content: React.ReactNode;
  children: React.ReactElement;
  placement?: Placement;
  /** Delay in ms before showing */
  delay?: number;
};

/**
 * Lightweight tooltip using Popper.js.
 * - Hover/focus to show
 * - Esc / blur to hide
 * - Avoids hydration issues (client-only)
 */
export function Tooltip({ content, children, placement = 'top', delay = 120 }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const refEl = useRef<HTMLElement | null>(null);
  const popEl = useRef<HTMLDivElement | null>(null);
  const arrowEl = useRef<HTMLDivElement | null>(null);
  const popper = useRef<Instance | null>(null);
  const t = useRef<number | null>(null);

  const child = useMemo(() => React.Children.only(children), [children]);

  useEffect(() => {
    if (!open) return;
    if (!refEl.current || !popEl.current) return;

    popper.current?.destroy();
    popper.current = createPopper(refEl.current, popEl.current, {
      placement,
      modifiers: [
        { name: 'offset', options: { offset: [0, 10] } },
        { name: 'preventOverflow', options: { padding: 12 } },
        { name: 'flip', options: { padding: 12 } },
        { name: 'arrow', options: { element: arrowEl.current, padding: 6 } }
      ]
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      popper.current?.destroy();
      popper.current = null;
    };
  }, [open, placement]);

  function show() {
    if (t.current) window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setOpen(true), delay);
  }
  function hide() {
    if (t.current) window.clearTimeout(t.current);
    setOpen(false);
  }

  const childProps: any = {
    onMouseEnter: (e: any) => {
      (child.props as any).onMouseEnter?.(e);
      show();
    },
    onMouseLeave: (e: any) => {
      (child.props as any).onMouseLeave?.(e);
      hide();
    },
    onFocus: (e: any) => {
      (child.props as any).onFocus?.(e);
      show();
    },
    onBlur: (e: any) => {
      (child.props as any).onBlur?.(e);
      hide();
    },
    'aria-describedby': open ? id : undefined,
    ref: (node: HTMLElement) => {
      refEl.current = node;
      const r: any = (child as any).ref;
      if (typeof r === 'function') r(node);
      else if (r && typeof r === 'object') r.current = node;
    }
  };

  return (
    <>
      {React.cloneElement(child as React.ReactElement<any>, childProps)}

      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popEl}
              id={id}
              role="tooltip"
              className="z-50 max-w-xs rounded-xl border border-line/50 bg-bg/95 px-3 py-2 text-xs leading-6 text-text shadow-lg backdrop-blur"
            >
              {content}
              <div ref={arrowEl} className="tooltip-arrow" />
              <style jsx>{`
                .tooltip-arrow {
                  position: absolute;
                  width: 10px;
                  height: 10px;
                  background: hsl(var(--bg) / 0.95);
                  transform: rotate(45deg);
                  border-left: 1px solid hsl(var(--line) / 0.5);
                  border-top: 1px solid hsl(var(--line) / 0.5);
                }
              `}</style>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
